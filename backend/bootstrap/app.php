<?php

use App\Http\Middleware\EnsureAdmin;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias([
            'admin' => EnsureAdmin::class,
        ]);
        $middleware->redirectGuestsTo(
            fn (Request $request): ?string =>
                $request->is('api/*') ? null : route('login')
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request, \Throwable $e): bool =>
                $request->is('api/*') || $request->expectsJson()
        );

        $exceptions->render(function (
            QueryException $e,
            Request $request
        ) {
            if (
                $request->is('api/*') &&
                $e->getCode() === '23P01' &&
                str_contains($e->getMessage(), 'bookings_no_overlap')
            ) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Jadwal lapangan sudah dipesan. Silakan pilih waktu lain.',
                ], 409);
            }

            return null;
        });
    })->create();
