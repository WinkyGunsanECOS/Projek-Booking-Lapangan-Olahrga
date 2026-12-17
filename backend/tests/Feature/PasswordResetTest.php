<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\CustomerPasswordResetNotification;
use Illuminate\Database\QueryException;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Schema;
use Illuminate\Notifications\Events\NotificationSending;
use Illuminate\Notifications\ChannelManager;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\Mailer\Exception\TransportException;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.url' => null,
            'app.frontend_url' => 'https://jaguar.example',
            'app.key' => 'password-reset-test-key',
        ]);
        DB::purge('sqlite');

        $this->createInMemorySchema();
        Notification::fake();
    }

    protected function tearDown(): void
    {
        DB::disconnect('sqlite');

        parent::tearDown();
    }

    public function test_customer_can_request_a_password_reset(): void
    {
        $customer = $this->createUser('customer@example.test');

        $this->postJson('/api/forgot-password', [
            'email' => $customer->email,
        ])
            ->assertOk()
            ->assertExactJson([
                'status' => 'success',
                'message' => 'Jika email terdaftar sebagai akun customer, tautan reset kata sandi akan dikirim.',
            ]);

        Notification::assertSentTo(
            $customer,
            CustomerPasswordResetNotification::class
        );
    }

    public function test_reset_notification_links_to_frontend_with_token_and_email(): void
    {
        $customer = $this->createUser('customer@example.test');

        $this->postJson('/api/forgot-password', [
            'email' => $customer->email,
        ])->assertOk();

        $sentNotification = null;
        Notification::assertSentTo(
            $customer,
            CustomerPasswordResetNotification::class,
            function (CustomerPasswordResetNotification $notification) use (&$sentNotification): bool {
                $sentNotification = $notification;

                return true;
            }
        );

        $url = $sentNotification->toMail($customer)->actionUrl;
        $this->assertSame('/reset-password/' . rawurlencode($sentNotification->token), parse_url($url, PHP_URL_PATH));

        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
        $this->assertSame($customer->email, $query['email']);
    }

    public function test_forgot_notification_is_sent_without_an_open_database_transaction(): void
    {
        $customer = $this->createUser('customer@example.test');

        $this->postJson('/api/forgot-password', [
            'email' => $customer->email,
        ])->assertOk();

        Notification::assertSentTo(
            $customer,
            CustomerPasswordResetNotification::class
        );

        $this->assertSame(0, DB::transactionLevel());
    }

    public function test_admin_and_unknown_email_receive_the_same_generic_response_without_notification(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);

        $adminResponse = $this->postJson('/api/forgot-password', [
            'email' => $admin->email,
        ]);
        $unknownResponse = $this->postJson('/api/forgot-password', [
            'email' => 'unknown@example.test',
        ]);

        $adminResponse->assertOk();
        $this->assertSame($adminResponse->getContent(), $unknownResponse->getContent());
        Notification::assertNothingSent();
    }

    public function test_admin_does_not_receive_a_reset_notification_if_the_loaded_user_role_is_stale(): void
    {
        $customer = $this->createUser('customer@example.test');
        DB::table('users')
            ->where('id', $customer->id)
            ->update(['role' => User::ROLE_ADMIN]);

        $customer->sendPasswordResetNotification('test-token');

        Notification::assertNothingSent();
    }

    public function test_smtp_failure_keeps_forgot_password_response_generic_and_does_not_change_account(): void
    {
        $customer = $this->createUser('customer@example.test');
        $broker = \Mockery::mock();
        $broker->shouldReceive('sendResetLink')
            ->once()
            ->andThrow(new TransportException('SMTP unavailable'));

        Password::shouldReceive('broker')
            ->once()
            ->andReturn($broker);

        $this->postJson('/api/forgot-password', [
            'email' => $customer->email,
        ])
            ->assertOk()
            ->assertExactJson([
                'status' => 'success',
                'message' => 'Jika email terdaftar sebagai akun customer, tautan reset kata sandi akan dikirim.',
            ]);

        $this->assertTrue(Hash::check('old-customer-password', $customer->fresh()->password));
    }

    public function test_valid_token_resets_customer_password_and_revokes_sanctum_tokens(): void
    {
        $customer = $this->createUser('customer@example.test');
        $token = Password::broker()->createToken($customer);
        $sanctumToken = $customer->createToken('existing-session')->plainTextToken;
        $customer->remember_token = 'old-remember-token';
        $customer->save();

        $this->postJson('/api/reset-password', [
            'email' => $customer->email,
            'token' => $token,
            'password' => 'new-customer-password',
            'password_confirmation' => 'new-customer-password',
        ])
            ->assertOk()
            ->assertJsonPath('status', 'success');

        $this->assertTrue(Hash::check('new-customer-password', $customer->fresh()->password));
        $this->assertNotSame('old-remember-token', $customer->fresh()->remember_token);
        $this->assertNull(PersonalAccessToken::findToken($sanctumToken));
        $this->withToken($sanctumToken)
            ->getJson('/api/my-bookings')
            ->assertUnauthorized();
    }

    public function test_invalid_token_is_rejected(): void
    {
        $customer = $this->createUser('customer@example.test');

        $this->submitReset($customer->email, 'invalid-token')
            ->assertStatus(422)
            ->assertJsonPath('message', 'Tautan reset kata sandi tidak valid atau kedaluwarsa.');
    }

    public function test_failed_reset_does_not_change_password_or_revoke_sanctum_tokens(): void
    {
        $customer = $this->createUser('customer@example.test');
        $sanctumToken = $customer->createToken('existing-session')->plainTextToken;

        $this->submitReset($customer->email, 'invalid-token')
            ->assertStatus(422);

        $this->assertTrue(Hash::check('old-customer-password', $customer->fresh()->password));
        $this->assertNotNull(PersonalAccessToken::findToken($sanctumToken));
    }

    public function test_expired_token_is_rejected(): void
    {
        $customer = $this->createUser('customer@example.test');
        $token = Password::broker()->createToken($customer);

        DB::table('password_reset_tokens')
            ->where('email', $customer->email)
            ->update(['created_at' => now()->subMinutes(61)]);

        $this->submitReset($customer->email, $token)
            ->assertStatus(422)
            ->assertJsonPath('message', 'Tautan reset kata sandi tidak valid atau kedaluwarsa.');
    }

    public function test_reset_token_cannot_be_used_twice(): void
    {
        $customer = $this->createUser('customer@example.test');
        $token = Password::broker()->createToken($customer);

        $this->postJson('/api/reset-password', [
            'email' => $customer->email,
            'token' => $token,
            'password' => 'first-new-password',
            'password_confirmation' => 'first-new-password',
        ])->assertOk();

        $this->submitReset($customer->email, $token)
            ->assertStatus(422);
    }

    public function test_reset_and_sanctum_changes_roll_back_if_broker_cannot_consume_reset_token(): void
    {
        $customer = $this->createUser('customer@example.test');
        $token = Password::broker()->createToken($customer);
        $sanctumToken = $customer->createToken('existing-session')->plainTextToken;

        DB::unprepared(
            "CREATE TRIGGER prevent_password_reset_token_delete
            BEFORE DELETE ON password_reset_tokens
            BEGIN
                SELECT RAISE(ABORT, 'forced password reset token delete failure');
            END"
        );
        $this->withoutExceptionHandling();

        try {
            $this->submitReset($customer->email, $token);
            $this->fail('Expected reset-token consumption to fail.');
        } catch (QueryException $exception) {
            $this->assertStringContainsString(
                'forced password reset token delete failure',
                $exception->getMessage()
            );
        }

        $this->assertTrue(Hash::check('old-customer-password', $customer->fresh()->password));
        $this->assertNotNull(PersonalAccessToken::findToken($sanctumToken));
        $this->assertTrue(
            DB::table('password_reset_tokens')
                ->where('email', $customer->email)
                ->exists()
        );
    }

    public function test_password_confirmation_must_match(): void
    {
        $customer = $this->createUser('customer@example.test');
        $token = Password::broker()->createToken($customer);

        $this->postJson('/api/reset-password', [
            'email' => $customer->email,
            'token' => $token,
            'password' => 'new-customer-password',
            'password_confirmation' => 'different-password',
        ])->assertStatus(422);

        $this->assertTrue(Hash::check('old-customer-password', $customer->fresh()->password));
    }

    public function test_admin_password_cannot_be_reset_through_customer_endpoint(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $token = Password::broker()->createToken($admin);

        $this->submitReset($admin->email, $token)
            ->assertStatus(422)
            ->assertJsonPath('message', 'Tautan reset kata sandi tidak valid atau kedaluwarsa.');

        $this->assertTrue(Hash::check('old-customer-password', $admin->fresh()->password));
    }

    public function test_forgot_password_is_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/forgot-password', [
                'email' => 'unknown@example.test',
            ])->assertOk();
        }

        $this->postJson('/api/forgot-password', [
            'email' => 'unknown@example.test',
        ])->assertStatus(429);
    }

    public function test_reset_password_is_rate_limited(): void
    {
        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->submitReset('unknown@example.test', 'invalid-token')
                ->assertStatus(422);
        }

        $this->submitReset('unknown@example.test', 'invalid-token')
            ->assertStatus(429);
    }

    private function submitReset(string $email, string $token)
    {
        return $this->postJson('/api/reset-password', [
            'email' => $email,
            'token' => $token,
            'password' => 'new-customer-password',
            'password_confirmation' => 'new-customer-password',
        ]);
    }

    private function createUser(
        string $email,
        string $role = User::ROLE_CUSTOMER
    ): User {
        $user = new User();
        $user->name = 'Test User';
        $user->email = $email;
        $user->password = 'old-customer-password';
        $user->role = $role;
        $user->save();

        return $user;
    }

    private function createInMemorySchema(): void
    {
        Schema::connection('sqlite')->create('users', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('email')->unique();
            $table->timestamp('email_verified_at')->nullable();
            $table->string('password');
            $table->rememberToken();
            $table->string('role')->default(User::ROLE_CUSTOMER);
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('password_reset_tokens', function (Blueprint $table): void {
            $table->string('email')->primary();
            $table->string('token');
            $table->timestamp('created_at')->nullable();
        });

        Schema::connection('sqlite')->create('personal_access_tokens', function (Blueprint $table): void {
            $table->id();
            $table->morphs('tokenable');
            $table->text('name');
            $table->string('token', 64)->unique();
            $table->text('abilities')->nullable();
            $table->timestamp('last_used_at')->nullable();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });
    }
}
