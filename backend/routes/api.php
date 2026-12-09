<?php

use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'message' => 'Backend Laravel Booking Lapangan siap!',
    ]);
});

use App\Http\Controllers\Api\FieldController;

Route::get('/sports', [FieldController::class, 'sports']);
Route::get('/fields', [FieldController::class, 'index']);