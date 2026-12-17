<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class AuthController extends Controller
{
    public function register(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = new User([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'password' => $validated['password'],
        ]);
        $user->role = User::ROLE_CUSTOMER;
        $user->save();

        $token = $user->createToken(
            'api-token',
            ['*'],
            now()->addMinutes(config('sanctum.expiration'))
        )->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Registrasi berhasil.',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ], 201);
    }

    public function login(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if (!$user || !Hash::check($validated['password'], $user->password)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Email atau password salah.',
            ], 401);
        }

        $token = $user->createToken(
            'api-token',
            ['*'],
            now()->addMinutes(config('sanctum.expiration'))
        )->plainTextToken;

        return response()->json([
            'status' => 'success',
            'message' => 'Login berhasil.',
            'data' => [
                'user' => $user,
                'token' => $token,
            ],
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'status' => 'success',
            'message' => 'Logout berhasil.',
        ]);
    }

    public function forgotPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
        ]);

        $customer = User::where('email', $validated['email'])
            ->where('role', User::ROLE_CUSTOMER)
            ->exists();

        if ($customer) {
            try {
                Password::broker()->sendResetLink([
                    'email' => $validated['email'],
                ]);
            } catch (TransportExceptionInterface $exception) {
                Log::error('Password reset email delivery failed.', [
                    'exception' => $exception,
                ]);
            }
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Jika email terdaftar sebagai akun customer, tautan reset kata sandi akan dikirim.',
        ]);
    }

    public function resetPassword(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $customer = User::where('email', $validated['email'])
            ->where('role', User::ROLE_CUSTOMER)
            ->exists();

        if (!$customer) {
            return $this->invalidPasswordResetResponse();
        }

        $status = DB::transaction(function () use ($validated) {
            return Password::broker()->reset(
                $validated,
                function (User $user, string $password): void {
                    $customer = User::whereKey($user->getKey())
                        ->lockForUpdate()
                        ->first();

                    if (!$customer || !$customer->isCustomer()) {
                        throw new HttpResponseException(
                            $this->invalidPasswordResetResponse()
                        );
                    }

                    $customer->password = $password;
                    $customer->remember_token = Str::random(60);
                    $customer->save();
                    $customer->tokens()->delete();
                }
            );
        });

        if ($status === Password::PASSWORD_RESET) {
            return response()->json([
                'status' => 'success',
                'message' => 'Kata sandi berhasil diatur ulang. Silakan masuk kembali.',
            ]);
        }

        return $this->invalidPasswordResetResponse();
    }

    private function invalidPasswordResetResponse()
    {
        return response()->json([
            'status' => 'error',
            'message' => 'Tautan reset kata sandi tidak valid atau kedaluwarsa.',
        ], 422);
    }
}
