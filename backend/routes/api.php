<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\FieldController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\OperatingHourController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\Admin\FieldController as AdminFieldController;
use App\Http\Controllers\Api\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\Admin\ReportController as AdminReportController;
use App\Http\Controllers\Api\Admin\SportController as AdminSportController;

// HEALTH CHECK
Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'Backend Laravel Booking Lapangan siap!',
    ]);
});

// DATA OLAHRAGA DAN LAPANGAN
Route::get('/sports', [FieldController::class, 'sports']);
Route::get('/fields', [FieldController::class, 'index']);

// JAM OPERASIONAL
Route::get('/operating-hours', [OperatingHourController::class, 'index']);

// AUTENTIKASI
Route::post('/register', [AuthController::class, 'register'])
    ->middleware('throttle:3,1');
Route::post('/login', [AuthController::class, 'login'])
    ->middleware('throttle:5,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])
    ->middleware('throttle:5,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])
    ->middleware('throttle:5,1');

// ROUTE YANG MEMERLUKAN LOGIN
Route::middleware('auth:sanctum')->group(function () {

    // LOGOUT
    Route::post('/logout', [AuthController::class, 'logout']);

    // RIWAYAT DAN DETAIL BOOKING
    Route::get('/my-bookings', [BookingController::class, 'myBookings']);
    Route::get('/bookings/{id}', [BookingController::class, 'show']);

    // BOOKING
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::post('/bookings/{id}/cancel', [BookingController::class, 'cancel'])
        ->whereNumber('id');

    // PEMBAYARAN SIMULASI
    Route::post('/payments/simulate', [PaymentController::class, 'simulate']);

});

Route::prefix('admin')
    ->middleware(['auth:sanctum', 'admin'])
    ->group(function () {
        Route::get('/dashboard', [AdminReportController::class, 'dashboard']);
        Route::get('/reports/revenue', [AdminReportController::class, 'revenue']);
        Route::get('/payments', [AdminReportController::class, 'payments']);

        Route::apiResource('sports', AdminSportController::class);
        Route::apiResource('fields', AdminFieldController::class);

        Route::get('/bookings', [AdminBookingController::class, 'index']);
        Route::get('/bookings/{booking}', [AdminBookingController::class, 'show'])
            ->whereNumber('booking');
        Route::patch('/bookings/{booking}/status', [AdminBookingController::class, 'updateStatus'])
            ->whereNumber('booking');

        Route::get('/operating-hours', [OperatingHourController::class, 'index']);
        Route::post('/operating-hours', [OperatingHourController::class, 'store']);
        Route::put('/operating-hours/{fieldId}/{day}', [OperatingHourController::class, 'update'])
            ->whereNumber(['fieldId', 'day']);
        Route::put('/fields/{fieldId}/operating-hours/{day}', [OperatingHourController::class, 'update'])
            ->whereNumber(['fieldId', 'day']);
    });