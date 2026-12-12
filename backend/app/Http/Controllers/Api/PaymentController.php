<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingStatusLog;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    public function simulate(Request $request): JsonResponse
    {
        if (!app()->environment(['local', 'testing'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Simulasi pembayaran hanya tersedia pada environment local/testing.',
            ], 403);
        }

        $validated = $request->validate([
            'booking_id' => ['required', 'integer'],
            'payment_method' => ['required', 'string', 'max:50'],
        ]);

        return DB::transaction(function () use ($request, $validated): JsonResponse {
            $booking = Booking::query()
                ->whereKey($validated['booking_id'])
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Booking tidak ditemukan.',
                ], 404);
            }

            if ($booking->status !== 'pending') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Booking tidak dapat dibayar karena statusnya bukan pending.',
                ], 409);
            }

            if (
                !$booking->expires_at ||
                $booking->expires_at->lessThanOrEqualTo(now())
            ) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Batas waktu pembayaran telah berakhir.',
                ], 409);
            }

            if ($booking->payment()->exists()) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Booking ini sudah memiliki pembayaran.',
                ], 409);
            }

            $payment = $booking->payment()->create([
                'payment_method' => $validated['payment_method'],
                'amount' => $booking->total_price,
                'status' => 'success',
                'reference_code' => 'SIM-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(6)),
                'paid_at' => now(),
            ]);

            $booking->update([
                'status' => 'confirmed',
            ]);

            BookingStatusLog::create([
                'booking_id' => $booking->id,
                'user_id' => $request->user()->id,
                'old_status' => 'pending',
                'new_status' => 'confirmed',
                'note' => 'Pembayaran simulasi berhasil.',
            ]);

            return response()->json([
                'status' => 'success',
                'message' => 'Simulasi pembayaran berhasil; ini bukan transaksi pembayaran sungguhan.',
                'data' => [
                    'id' => $payment->id,
                    'booking_id' => $payment->booking_id,
                    'payment_method' => $payment->payment_method,
                    'amount' => $payment->amount,
                    'status' => $payment->status,
                    'reference_code' => $payment->reference_code,
                    'paid_at' => $payment->paid_at,
                    'booking' => [
                        'booking_code' => $booking->booking_code,
                        'status' => $booking->status,
                    ],
                ],
            ], 201);
        });
    }
}