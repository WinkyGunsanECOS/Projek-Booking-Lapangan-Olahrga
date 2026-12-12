<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingStatusLog;
use App\Models\Field;
use App\Models\Payment;
use App\Models\Sport;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use DateTimeInterface;
use Illuminate\Support\Facades\Auth;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Schema;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminAuthorizationTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        config([
            'database.default' => 'sqlite',
            'database.connections.sqlite.database' => ':memory:',
            'database.connections.sqlite.url' => null,
        ]);
        DB::purge('sqlite');

        $this->createInMemorySchema();
    }

    protected function tearDown(): void
    {
        DB::disconnect('sqlite');

        parent::tearDown();
    }

    public function test_customer_can_log_in(): void
    {
        $this->createUser('customer@example.test', 'customer');

        $this->postJson('/api/login', [
            'email' => 'customer@example.test',
            'password' => 'customer-password',
        ])
            ->assertOk()
            ->assertJsonPath('data.user.role', User::ROLE_CUSTOMER)
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_login_rate_limit_returns_429_after_five_attempts(): void
    {
        $this->createUser('customer@example.test');

        for ($attempt = 0; $attempt < 5; $attempt++) {
            $this->postJson('/api/login', [
                'email' => 'customer@example.test',
                'password' => 'wrong-password',
            ])->assertUnauthorized();
        }

        $this->postJson('/api/login', [
            'email' => 'customer@example.test',
            'password' => 'customer-password',
        ])->assertStatus(429);
    }

    public function test_registration_rate_limit_returns_429_after_three_attempts(): void
    {
        for ($attempt = 0; $attempt < 3; $attempt++) {
            $this->postJson('/api/register', [
                'name' => 'New User',
                'email' => "new-user-{$attempt}@example.test",
                'password' => 'customer-password',
                'password_confirmation' => 'customer-password',
            ])->assertCreated();
        }

        $this->postJson('/api/register', [
            'name' => 'Blocked User',
            'email' => 'blocked-user@example.test',
            'password' => 'customer-password',
            'password_confirmation' => 'customer-password',
        ])->assertStatus(429);
    }

    public function test_login_and_registration_tokens_expire_after_seven_days(): void
    {
        $this->createUser('customer@example.test');

        $loginToken = $this->postJson('/api/login', [
            'email' => 'customer@example.test',
            'password' => 'customer-password',
        ])
            ->assertOk()
            ->json('data.token');

        $registeredToken = $this->postJson('/api/register', [
            'name' => 'New User',
            'email' => 'new-user@example.test',
            'password' => 'customer-password',
            'password_confirmation' => 'customer-password',
        ])
            ->assertCreated()
            ->json('data.token');

        $this->assertTokenExpiresAfterSevenDays($loginToken);
        $this->assertTokenExpiresAfterSevenDays($registeredToken);
    }

    public function test_expired_and_legacy_tokens_are_rejected(): void
    {
        $user = $this->createUser('customer@example.test');

        $expiredToken = $user->createToken(
            'expired-token',
            ['*'],
            now()->subSecond()
        )->plainTextToken;

        $this->withToken($expiredToken)
            ->getJson('/api/my-bookings')
            ->assertUnauthorized();

        $legacyToken = $user->createToken('legacy-token')->plainTextToken;
        $accessToken = PersonalAccessToken::findToken($legacyToken);
        $accessToken->forceFill([
            'created_at' => now()->subDays(8),
            'expires_at' => null,
        ])->save();

        $this->withToken($legacyToken)
            ->getJson('/api/my-bookings')
            ->assertUnauthorized();
    }

    public function test_admin_can_log_in(): void
    {
        $this->createUser('admin@example.test', User::ROLE_ADMIN);

        $this->postJson('/api/login', [
            'email' => 'admin@example.test',
            'password' => 'customer-password',
        ])
            ->assertOk()
            ->assertJsonPath('data.user.role', User::ROLE_ADMIN)
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_public_registration_always_creates_a_customer(): void
    {
        $this->postJson('/api/register', [
            'name' => 'New User',
            'email' => 'new-user@example.test',
            'password' => 'customer-password',
            'password_confirmation' => 'customer-password',
            'role' => User::ROLE_ADMIN,
        ])
            ->assertCreated()
            ->assertJsonPath('data.user.role', User::ROLE_CUSTOMER);

        $this->assertDatabaseHas('users', [
            'email' => 'new-user@example.test',
            'role' => User::ROLE_CUSTOMER,
        ], 'sqlite');
    }

    public function test_customer_cannot_pass_admin_middleware(): void
    {
        Sanctum::actingAs($this->createUser('customer@example.test'));

        $this->getJson('/api/admin/sports')->assertForbidden();
    }

    public function test_admin_can_pass_admin_middleware(): void
    {
        Sanctum::actingAs($this->createUser(
            'admin@example.test',
            User::ROLE_ADMIN
        ));

        $this->getJson('/api/admin/sports')->assertOk();
    }

    public function test_unauthenticated_admin_request_gets_json_401(): void
    {
        $this->get('/api/admin/sports')
            ->assertUnauthorized()
            ->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_api_error_does_not_expose_exception_details_when_debug_is_disabled(): void
    {
        config(['app.debug' => false]);
        Route::get('/api/security-test-error', function () {
            throw new \RuntimeException('private-debug-detail-marker');
        });

        $this->getJson('/api/security-test-error')
            ->assertStatus(500)
            ->assertDontSee('private-debug-detail-marker')
            ->assertDontSee('RuntimeException')
            ->assertDontSee('vendor/');
    }

    public function test_admin_can_manage_sports_and_cannot_delete_one_with_fields(): void
    {
        Sanctum::actingAs($this->createUser('admin@example.test', User::ROLE_ADMIN));

        $sportId = $this->postJson('/api/admin/sports', [
            'name' => 'Futsal',
            'slug' => 'futsal',
            'description' => 'Olahraga futsal.',
        ])
            ->assertCreated()
            ->json('data.id');

        $this->getJson('/api/admin/sports')
            ->assertOk()
            ->assertJsonFragment(['slug' => 'futsal']);

        $this->getJson("/api/admin/sports/{$sportId}")
            ->assertOk()
            ->assertJsonPath('data.name', 'Futsal');

        $this->putJson("/api/admin/sports/{$sportId}", [
            'name' => 'Futsal Indoor',
            'slug' => 'futsal-indoor',
            'description' => 'Lapangan futsal indoor.',
        ])
            ->assertOk()
            ->assertJsonPath('data.slug', 'futsal-indoor');

        $this->postJson('/api/admin/fields', [
            'sport_id' => $sportId,
            'name' => 'Futsal A1',
            'price_per_hour' => 100000,
        ])->assertCreated();

        $this->deleteJson("/api/admin/sports/{$sportId}")
            ->assertStatus(409);

        $this->assertDatabaseHas('sports', ['id' => $sportId], 'sqlite');
        $this->assertDatabaseHas('fields', ['sport_id' => $sportId], 'sqlite');

        $emptySport = Sport::create([
            'name' => 'Basket',
            'slug' => 'basket',
            'description' => null,
        ]);

        $this->deleteJson("/api/admin/sports/{$emptySport->id}")
            ->assertNoContent();
    }

    public function test_admin_can_manage_fields_and_inactive_field_cannot_be_booked(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $sport = Sport::create([
            'name' => 'Badminton',
            'slug' => 'badminton',
            'description' => null,
        ]);

        Sanctum::actingAs($admin);

        $fieldId = $this->postJson('/api/admin/fields', [
            'sport_id' => $sport->id,
            'name' => 'Badminton A1',
            'price_per_hour' => 50000,
            'image_url' => 'https://example.test/field.png',
        ])
            ->assertCreated()
            ->json('data.id');

        $this->getJson('/api/admin/fields')
            ->assertOk()
            ->assertJsonFragment(['id' => $fieldId, 'is_active' => true]);

        $this->patchJson("/api/admin/fields/{$fieldId}", [
            'name' => 'Badminton A1 Updated',
            'price_per_hour' => 0,
            'is_active' => false,
        ])
            ->assertOk()
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.price_per_hour', 0);

        $this->getJson('/api/admin/fields')
            ->assertOk()
            ->assertJsonFragment(['id' => $fieldId, 'is_active' => false]);

        $this->getJson('/api/fields')->assertJsonCount(0, 'data');

        Sanctum::actingAs($this->createUser('customer@example.test'));

        $this->postJson('/api/bookings', [
            'field_id' => $fieldId,
            'booking_date' => now()->addDay()->toDateString(),
            'start_time' => '08:00',
            'duration_hours' => 1,
        ])->assertNotFound();
    }

    public function test_admin_cannot_delete_a_field_with_booking_history(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $sport = Sport::create([
            'name' => 'Padel',
            'slug' => 'padel',
            'description' => null,
        ]);
        $field = Field::create([
            'sport_id' => $sport->id,
            'name' => 'Padel A1',
            'price_per_hour' => 100000,
            'is_active' => true,
        ]);

        Booking::create([
            'booking_code' => 'BK-HISTORY-001',
            'user_id' => $admin->id,
            'field_id' => $field->id,
            'booking_date' => now()->addDay()->toDateString(),
            'start_time' => '08:00',
            'end_time' => '09:00',
            'duration_hours' => 1,
            'total_price' => 100000,
            'status' => 'expired',
        ]);

        Sanctum::actingAs($admin);

        $this->deleteJson("/api/admin/fields/{$field->id}")
            ->assertStatus(409);

        $this->assertDatabaseHas('fields', ['id' => $field->id], 'sqlite');
    }

    public function test_admin_can_create_update_and_close_operating_hours(): void
    {
        Sanctum::actingAs($this->createUser('admin@example.test', User::ROLE_ADMIN));

        $sport = Sport::create([
            'name' => 'Basket',
            'slug' => 'basket',
            'description' => null,
        ]);
        $field = Field::create([
            'sport_id' => $sport->id,
            'name' => 'Basket A1',
            'price_per_hour' => 80000,
            'is_active' => true,
        ]);

        $schedule = [
            'field_id' => $field->id,
            'day_of_week' => 1,
            'open_time' => '08:00',
            'close_time' => '22:00',
            'is_closed' => false,
        ];

        $scheduleId = $this->postJson('/api/admin/operating-hours', $schedule)
            ->assertCreated()
            ->json('data.id');

        $this->postJson('/api/admin/operating-hours', $schedule)
            ->assertStatus(409);

        $this->getJson('/api/admin/operating-hours')
            ->assertOk()
            ->assertJsonFragment(['id' => $scheduleId]);

        $this->putJson("/api/admin/operating-hours/{$field->id}/1", [
            'open_time' => '08:00',
            'close_time' => '07:00',
            'is_closed' => false,
        ])->assertUnprocessable();

        $response = $this->putJson("/api/admin/operating-hours/{$field->id}/1", [
            'open_time' => '09:00',
            'close_time' => '21:00',
            'is_closed' => false,
        ])
            ->assertOk();

        $this->assertSame('09:00', substr($response->json('data.open_time'), 0, 5));

        $this->putJson("/api/admin/operating-hours/{$field->id}/1", [
            'is_closed' => true,
        ])
            ->assertOk()
            ->assertJsonPath('data.is_closed', true)
            ->assertJsonPath('data.open_time', null)
            ->assertJsonPath('data.close_time', null);

        $this->postJson('/api/admin/operating-hours', [
            ...$schedule,
            'day_of_week' => 8,
        ])->assertUnprocessable();

        $this->getJson('/api/operating-hours')->assertOk();
    }

    public function test_field_validation_rejects_negative_price_invalid_sport_and_invalid_image_url(): void
    {
        Sanctum::actingAs($this->createUser('admin@example.test', User::ROLE_ADMIN));

        $this->postJson('/api/admin/fields', [
            'sport_id' => 999,
            'name' => 'Invalid Field',
            'price_per_hour' => -1,
            'image_url' => 'not-a-url',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['sport_id', 'price_per_hour', 'image_url']);
    }

    public function test_logout_revokes_the_current_sanctum_token(): void
    {
        $this->createUser('customer@example.test');

        $token = $this->postJson('/api/login', [
            'email' => 'customer@example.test',
            'password' => 'customer-password',
        ])
            ->assertOk()
            ->json('data.token');

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0, 'sqlite');
        Auth::forgetGuards();
        $this->withToken($token)
            ->getJson('/api/my-bookings')
            ->assertUnauthorized();
    }

    public function test_existing_customer_endpoints_still_respond(): void
    {
        $this->getJson('/api/health')->assertOk();
        $this->getJson('/api/sports')->assertOk();
        $this->getJson('/api/fields')->assertOk();

        Sanctum::actingAs($this->createUser('history@example.test'));

        $this->getJson('/api/my-bookings')
            ->assertOk()
            ->assertJsonPath('data', []);
    }

    public function test_admin_can_filter_paginate_and_view_booking_details_safely(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $customer = $this->createUser('booking-customer@example.test');
        $field = $this->createField();
        $booking = $this->createBooking($customer, $field);
        $this->createBooking($customer, $field);
        $payment = Payment::create([
            'booking_id' => $booking->id,
            'payment_method' => 'simulation',
            'amount' => $booking->total_price,
            'status' => 'pending',
        ]);
        BookingStatusLog::create([
            'booking_id' => $booking->id,
            'user_id' => $customer->id,
            'old_status' => null,
            'new_status' => 'pending',
            'note' => 'Booking dibuat.',
        ]);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/admin/bookings?' . http_build_query([
            'status' => 'pending',
            'booking_date' => $booking->booking_date->toDateString(),
            'field_id' => $field->id,
            'per_page' => 1,
        ]))
            ->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.per_page', 1)
            ->assertJsonPath('data.data.0.user.email', $customer->email)
            ->assertJsonPath('data.data.0.field.sport.name', $field->sport->name);

        $listedUser = $response->json('data.data.0.user');
        $this->assertArrayNotHasKey('password', $listedUser);
        $this->assertArrayNotHasKey('remember_token', $listedUser);

        $this->getJson("/api/admin/bookings/{$booking->id}")
            ->assertOk()
            ->assertJsonPath('data.payment.id', $payment->id)
            ->assertJsonPath('data.status_logs.0.user.id', $customer->id);
    }

    public function test_booking_admin_routes_require_admin_authorization(): void
    {
        $this->getJson('/api/admin/bookings')->assertUnauthorized();

        Sanctum::actingAs($this->createUser('customer@example.test'));

        $this->getJson('/api/admin/bookings')->assertForbidden();
    }

    public function test_customer_can_cancel_own_pending_booking_but_not_another_customers_booking(): void
    {
        $customer = $this->createUser('customer@example.test');
        $otherCustomer = $this->createUser('other-customer@example.test');
        $field = $this->createField();
        $ownBooking = $this->createBooking($customer, $field);
        $otherBooking = $this->createBooking($otherCustomer, $field);

        Sanctum::actingAs($customer);

        $this->postJson("/api/bookings/{$ownBooking->id}/cancel")
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->postJson("/api/bookings/{$otherBooking->id}/cancel")
            ->assertNotFound();

        $this->assertDatabaseHas('booking_status_logs', [
            'booking_id' => $ownBooking->id,
            'user_id' => $customer->id,
            'old_status' => 'pending',
            'new_status' => 'cancelled',
        ], 'sqlite');
        $this->assertDatabaseHas('bookings', [
            'id' => $otherBooking->id,
            'status' => 'pending',
        ], 'sqlite');
        $this->assertDatabaseMissing('booking_status_logs', [
            'booking_id' => $otherBooking->id,
        ], 'sqlite');
    }

    public function test_customer_cannot_cancel_confirmed_booking(): void
    {
        $customer = $this->createUser('customer@example.test');
        $booking = $this->createBooking($customer, $this->createField(), [
            'status' => 'confirmed',
        ]);

        Sanctum::actingAs($customer);

        $this->postJson("/api/bookings/{$booking->id}/cancel")
            ->assertUnprocessable();

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'confirmed',
        ], 'sqlite');
        $this->assertDatabaseMissing('booking_status_logs', [
            'booking_id' => $booking->id,
        ], 'sqlite');
    }

    public function test_admin_status_transitions_are_limited_and_logged(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $field = $this->createField();
        $pendingBooking = $this->createBooking($admin, $field);
        $futureBooking = $this->createBooking($admin, $field, [
            'booking_date' => now()->addDay()->toDateString(),
            'status' => 'confirmed',
        ]);
        $endedBooking = $this->createBooking($admin, $field, [
            'booking_date' => now()->subDay()->toDateString(),
            'status' => 'confirmed',
        ]);
        $expiredBooking = $this->createBooking($admin, $field, [
            'status' => 'expired',
        ]);

        Sanctum::actingAs($admin);

        $this->patchJson("/api/admin/bookings/{$pendingBooking->id}/status", [
            'status' => 'confirmed',
        ])->assertUnprocessable();

        $this->patchJson("/api/admin/bookings/{$pendingBooking->id}/status", [
            'status' => 'expired',
        ])->assertUnprocessable();

        $this->patchJson("/api/admin/bookings/{$futureBooking->id}/status", [
            'status' => 'completed',
        ])->assertUnprocessable();

        $this->patchJson("/api/admin/bookings/{$expiredBooking->id}/status", [
            'status' => 'cancelled',
        ])->assertUnprocessable();

        $this->patchJson("/api/admin/bookings/{$pendingBooking->id}/status", [
            'status' => 'cancelled',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'cancelled');

        $this->patchJson("/api/admin/bookings/{$endedBooking->id}/status", [
            'status' => 'completed',
        ])
            ->assertOk()
            ->assertJsonPath('data.status', 'completed');

        $this->assertDatabaseHas('booking_status_logs', [
            'booking_id' => $pendingBooking->id,
            'user_id' => $admin->id,
            'old_status' => 'pending',
            'new_status' => 'cancelled',
        ], 'sqlite');
        $this->assertDatabaseHas('booking_status_logs', [
            'booking_id' => $endedBooking->id,
            'user_id' => $admin->id,
            'old_status' => 'confirmed',
            'new_status' => 'completed',
        ], 'sqlite');
    }

    public function test_scheduler_expires_pending_bookings_and_writes_an_unattributed_log(): void
    {
        $booking = $this->createBooking($this->createUser('customer@example.test'), $this->createField(), [
            'expires_at' => now()->subMinute(),
        ]);

        $this->artisan('bookings:expire-pending')->assertExitCode(0);

        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'expired',
        ], 'sqlite');
        $this->assertDatabaseHas('booking_status_logs', [
            'booking_id' => $booking->id,
            'user_id' => null,
            'old_status' => 'pending',
            'new_status' => 'expired',
        ], 'sqlite');
    }

    public function test_existing_payment_simulation_still_confirms_booking_and_logs_transition(): void
    {
        $customer = $this->createUser('customer@example.test');
        $booking = $this->createBooking($customer, $this->createField(), [
            'expires_at' => now()->addMinutes(15),
        ]);

        Sanctum::actingAs($customer);

        $this->postJson('/api/payments/simulate', [
            'booking_id' => $booking->id,
            'payment_method' => 'simulation',
        ])
            ->assertCreated()
            ->assertJsonPath('message', 'Simulasi pembayaran berhasil; ini bukan transaksi pembayaran sungguhan.')
            ->assertJsonPath('data.booking.status', 'confirmed');

        $this->assertDatabaseHas('payments', [
            'booking_id' => $booking->id,
            'status' => 'success',
        ], 'sqlite');
        $this->assertDatabaseHas('booking_status_logs', [
            'booking_id' => $booking->id,
            'user_id' => $customer->id,
            'old_status' => 'pending',
            'new_status' => 'confirmed',
        ], 'sqlite');
    }

    public function test_payment_is_rejected_at_the_exact_expiration_deadline(): void
    {
        $now = Carbon::parse('2026-12-13 12:00:00', 'Asia/Jakarta');
        Carbon::setTestNow($now);

        try {
            $customer = $this->createUser('customer@example.test');
            $booking = $this->createBooking($customer, $this->createField(), [
                'expires_at' => $now,
            ]);

            Sanctum::actingAs($customer);

            $this->postJson('/api/payments/simulate', [
                'booking_id' => $booking->id,
                'payment_method' => 'simulation',
            ])->assertStatus(409);

            $this->assertDatabaseMissing('payments', [
                'booking_id' => $booking->id,
            ], 'sqlite');
        } finally {
            Carbon::setTestNow();
        }
    }

    public function test_postgresql_constraint_migrations_are_safe_to_load_on_sqlite_tests(): void
    {
        $overlapMigration = require database_path(
            'migrations/2026_12_09_223526_add_booking_overlap_constraint.php'
        );
        $statusMigration = require database_path(
            'migrations/2026_12_13_010000_add_booking_and_payment_status_checks.php'
        );

        $overlapMigration->up();
        $statusMigration->up();
        $statusMigration->down();
        $overlapMigration->down();

        $this->assertTrue(Schema::connection('sqlite')->hasTable('bookings'));
        $this->assertTrue(Schema::connection('sqlite')->hasTable('payments'));
    }

    public function test_drop_field_type_migration_rollback_preserves_existing_fields(): void
    {
        $field = $this->createField();
        $migration = require database_path(
            'migrations/2026_12_09_181441_drop_type_from_fields_table.php'
        );

        $migration->down();

        $this->assertTrue(Schema::connection('sqlite')->hasColumn('fields', 'type'));
        $this->assertDatabaseHas('fields', [
            'id' => $field->id,
            'name' => $field->name,
            'type' => null,
        ], 'sqlite');
    }

    public function test_payment_simulation_is_rejected_outside_local_and_testing(): void
    {
        $customer = $this->createUser('customer@example.test');
        $booking = $this->createBooking($customer, $this->createField(), [
            'expires_at' => now()->addMinutes(15),
        ]);
        Sanctum::actingAs($customer);

        $this->app->detectEnvironment(fn () => 'production');

        $this->postJson('/api/payments/simulate', [
            'booking_id' => $booking->id,
            'payment_method' => 'simulation',
        ])->assertForbidden();

        $this->assertDatabaseMissing('payments', [
            'booking_id' => $booking->id,
        ], 'sqlite');
        $this->assertDatabaseHas('bookings', [
            'id' => $booking->id,
            'status' => 'pending',
        ], 'sqlite');

        $this->app->detectEnvironment(fn () => 'local');

        $this->postJson('/api/payments/simulate', [
            'booking_id' => $booking->id,
            'payment_method' => 'simulation',
        ])->assertCreated();
    }

    public function test_admin_dashboard_reports_booking_statuses_and_successful_payments(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $field = $this->createField();

        foreach (['pending', 'confirmed', 'completed', 'cancelled', 'expired'] as $status) {
            $this->createBooking($admin, $field, ['status' => $status]);
        }

        $firstSuccess = $this->createBooking($admin, $field);
        $secondSuccess = $this->createBooking($admin, $field);
        $pendingPayment = $this->createBooking($admin, $field);
        $failedPayment = $this->createBooking($admin, $field);
        $this->createPayment($firstSuccess, 'success', 120000, now());
        $this->createPayment($secondSuccess, 'success', 80000, now());
        $this->createPayment($pendingPayment, 'pending', 500000);
        $this->createPayment($failedPayment, 'failed', 700000);

        $this->getJson('/api/admin/dashboard')->assertUnauthorized();

        Sanctum::actingAs($this->createUser('customer@example.test'));
        $this->getJson('/api/admin/dashboard')->assertForbidden();

        Sanctum::actingAs($admin);
        $this->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.total_bookings', 9)
            ->assertJsonPath('data.pending_bookings', 5)
            ->assertJsonPath('data.confirmed_bookings', 1)
            ->assertJsonPath('data.completed_bookings', 1)
            ->assertJsonPath('data.cancelled_bookings', 1)
            ->assertJsonPath('data.expired_bookings', 1)
            ->assertJsonPath('data.successful_payments', 2)
            ->assertJsonPath('data.total_revenue', 200000);
    }

    public function test_revenue_report_counts_only_successful_payments_with_wib_date_boundaries(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $sport = Sport::create([
            'name' => 'Futsal',
            'slug' => 'futsal-report',
            'description' => null,
        ]);
        $firstField = Field::create([
            'sport_id' => $sport->id,
            'name' => 'Futsal A',
            'price_per_hour' => 100000,
            'is_active' => true,
        ]);
        $secondField = Field::create([
            'sport_id' => $sport->id,
            'name' => 'Futsal B',
            'price_per_hour' => 100000,
            'is_active' => true,
        ]);
        $today = now()->toDateString();
        $customer = $this->createUser('customer@example.test');

        $firstBooking = $this->createBooking($customer, $firstField);
        $secondBooking = $this->createBooking($customer, $secondField);
        $outsideBooking = $this->createBooking($customer, $secondField);
        $pendingBooking = $this->createBooking($customer, $firstField);
        $failedBooking = $this->createBooking($customer, $secondField);

        $this->createPayment(
            $firstBooking,
            'success',
            120000,
            CarbonImmutable::parse($today . ' 00:00:00', 'Asia/Jakarta')
        );
        $this->createPayment(
            $secondBooking,
            'success',
            50000,
            CarbonImmutable::parse($today . ' 23:59:59', 'Asia/Jakarta')
        );
        $this->createPayment(
            $outsideBooking,
            'success',
            40000,
            CarbonImmutable::parse($today, 'Asia/Jakarta')->addDay()
        );
        $this->createPayment($pendingBooking, 'pending', 900000);
        $this->createPayment($failedBooking, 'failed', 800000);

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/admin/reports/revenue?' . http_build_query([
            'start_date' => $today,
            'end_date' => $today,
        ]))
            ->assertOk()
            ->assertJsonPath('data.timezone', 'Asia/Jakarta')
            ->assertJsonPath('data.successful_transactions', 2)
            ->assertJsonPath('data.total_revenue', 170000)
            ->assertJsonPath('data.revenue_by_sport.0.revenue', 170000);

        $revenueByField = $response->json('data.revenue_by_field');
        $revenueBySport = $response->json('data.revenue_by_sport');

        $this->assertCount(2, $revenueByField);
        $this->assertCount(1, $revenueBySport);
        $this->assertSame(
            170000,
            array_sum(array_column($revenueByField, 'revenue'))
        );
        $this->assertSame(
            170000,
            array_sum(array_column($revenueBySport, 'revenue'))
        );
    }

    public function test_reporting_rejects_invalid_or_reversed_dates(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        Sanctum::actingAs($admin);

        $this->getJson('/api/admin/reports/revenue?start_date=2026-02-30&end_date=2026-03-01')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['start_date']);

        $this->getJson('/api/admin/reports/revenue?start_date=2026-03-02&end_date=2026-03-01')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['end_date']);

        $this->getJson('/api/admin/payments?payment_date=not-a-date')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['payment_date']);
    }

    public function test_admin_payment_history_is_filtered_paginated_and_excludes_sensitive_data(): void
    {
        $admin = $this->createUser('admin@example.test', User::ROLE_ADMIN);
        $customer = $this->createUser('payment-customer@example.test');
        $field = $this->createField();
        $firstBooking = $this->createBooking($customer, $field);
        $secondBooking = $this->createBooking($customer, $field);
        $this->createPayment($firstBooking, 'success', 100000, now());
        $this->createPayment($secondBooking, 'success', 150000, now());
        $this->createPayment(
            $this->createBooking($customer, $field),
            'failed',
            200000
        );

        Sanctum::actingAs($admin);

        $response = $this->getJson('/api/admin/payments?' . http_build_query([
            'status' => 'success',
            'payment_date' => now()->toDateString(),
            'per_page' => 1,
        ]))
            ->assertOk()
            ->assertJsonPath('data.total', 2)
            ->assertJsonPath('data.per_page', 1)
            ->assertJsonPath('data.data.0.status', 'success')
            ->assertJsonPath('data.data.0.booking.user.email', $customer->email)
            ->assertJsonPath('data.data.0.booking.field.name', $field->name);

        $listedUser = $response->json('data.data.0.booking.user');
        $this->assertArrayNotHasKey('password', $listedUser);
        $this->assertArrayNotHasKey('remember_token', $listedUser);
        $this->assertArrayNotHasKey('token', $listedUser);
    }

    public function test_admin_promotion_requires_explicit_confirmation(): void
    {
        $user = $this->createUser('new-admin@example.test');

        $this->artisan('users:promote-admin', ['email' => $user->email])
            ->expectsConfirmation(
                "Jadikan {$user->email} sebagai admin?",
                'yes'
            )
            ->assertExitCode(0);

        $this->assertDatabaseHas('users', [
            'email' => $user->email,
            'role' => User::ROLE_ADMIN,
        ], 'sqlite');
    }

    private function createUser(string $email, string $role = User::ROLE_CUSTOMER): User
    {
        $user = User::factory()->create([
            'email' => $email,
            'password' => 'customer-password',
        ]);

        if ($role !== User::ROLE_CUSTOMER) {
            $user->forceFill(['role' => $role])->save();
        }

        return $user;
    }

    private function assertTokenExpiresAfterSevenDays(string $plainTextToken): void
    {
        $accessToken = PersonalAccessToken::findToken($plainTextToken);

        $this->assertNotNull($accessToken);
        $this->assertNotNull($accessToken->expires_at);

        $actualLifetime = $accessToken->expires_at->getTimestamp()
            - $accessToken->created_at->getTimestamp();

        $this->assertLessThanOrEqual(2, abs($actualLifetime - (7 * 24 * 60 * 60)));
    }

    private function createField(): Field
    {
        $sport = Sport::create([
            'name' => 'Futsal',
            'slug' => 'futsal-' . uniqid(),
            'description' => null,
        ]);

        return Field::create([
            'sport_id' => $sport->id,
            'name' => 'Lapangan ' . $sport->id,
            'price_per_hour' => 100000,
            'is_active' => true,
        ]);
    }

    private function createBooking(User $user, Field $field, array $attributes = []): Booking
    {
        return Booking::create(array_merge([
            'booking_code' => 'BK-TEST-' . uniqid(),
            'user_id' => $user->id,
            'field_id' => $field->id,
            'booking_date' => now()->toDateString(),
            'start_time' => '08:00:00',
            'end_time' => '09:00:00',
            'duration_hours' => 1,
            'total_price' => 100000,
            'status' => 'pending',
            'expires_at' => null,
        ], $attributes));
    }

    private function createPayment(
        Booking $booking,
        string $status,
        int $amount,
        ?DateTimeInterface $paidAt = null
    ): Payment {
        return Payment::create([
            'booking_id' => $booking->id,
            'payment_method' => 'simulation',
            'amount' => $amount,
            'status' => $status,
            'reference_code' => $status === 'success' ? 'SIM-' . uniqid() : null,
            'paid_at' => $paidAt,
        ]);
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

        Schema::connection('sqlite')->create('sports', function (Blueprint $table): void {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('fields', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('sport_id')->constrained('sports');
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('price_per_hour');
            $table->string('image_url')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('bookings', function (Blueprint $table): void {
            $table->id();
            $table->string('booking_code')->unique();
            $table->unsignedBigInteger('user_id');
            $table->unsignedBigInteger('field_id');
            $table->date('booking_date');
            $table->time('start_time');
            $table->time('end_time');
            $table->unsignedSmallInteger('duration_hours');
            $table->unsignedBigInteger('total_price');
            $table->string('status')->default('pending');
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('payments', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('booking_id')->unique();
            $table->string('payment_method');
            $table->unsignedBigInteger('amount');
            $table->string('status')->default('pending');
            $table->string('reference_code')->nullable()->unique();
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('booking_status_logs', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('booking_id');
            $table->unsignedBigInteger('user_id')->nullable();
            $table->string('old_status')->nullable();
            $table->string('new_status');
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::connection('sqlite')->create('operating_hours', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('field_id')->constrained('fields')->cascadeOnDelete();
            $table->unsignedSmallInteger('day_of_week');
            $table->time('open_time')->nullable();
            $table->time('close_time')->nullable();
            $table->boolean('is_closed')->default(false);
            $table->timestamps();
            $table->unique(['field_id', 'day_of_week']);
        });
    }
}
