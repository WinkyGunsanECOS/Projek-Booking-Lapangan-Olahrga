<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingStatusLog;
use App\Models\Field;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    // Membuat booking baru.
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'field_id' => ['required', 'integer', 'exists:fields,id'],
            'booking_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'start_time' => ['required', 'date_format:H:i'],
            'duration_hours' => ['required', 'integer', 'min:1', 'max:4'],
        ]);

        $field = Field::whereKey($validated['field_id'])
            ->where('is_active', true)
            ->first();

        if (!$field) {
            return response()->json([
                'status' => 'error',
                'message' => 'Lapangan tidak ditemukan atau tidak aktif.',
            ], 404);
        }

        $start = \Carbon\Carbon::createFromFormat(
            'H:i',
            $validated['start_time']
        );

        $end = $start->copy()->addHours($validated['duration_hours']);

        if ($end->format('H:i') > '22:00' || $start->format('H:i') < '08:00') {
            throw ValidationException::withMessages([
                'start_time' => ['Booking harus berada dalam jam operasional 08.00–22.00.'],
            ]);
        }

        $date = \Carbon\Carbon::createFromFormat(
            'Y-m-d',
            $validated['booking_date']
        );

        // ISO weekday: Senin = 1 sampai Minggu = 7.
        $dayOfWeek = $date->dayOfWeekIso;

        $operatingHour = $field->operatingHours()
            ->where('day_of_week', $dayOfWeek)
            ->first();

        if ($operatingHour) {
            if (
                $operatingHour->is_closed ||
                $validated['start_time'] < substr($operatingHour->open_time, 0, 5) ||
                $end->format('H:i') > substr($operatingHour->close_time, 0, 5)
            ) {
                throw ValidationException::withMessages([
                    'booking_date' => ['Lapangan tutup atau waktu booking di luar jam operasional.'],
                ]);
            }
        }

        $now = now();

        if ($date->isToday() && $start->format('H:i') <= $now->format('H:i')) {
            throw ValidationException::withMessages([
                'start_time' => ['Waktu booking harus lebih awal dari jadwal saat ini.'],
            ]);
        }

        $totalPrice = $field->price_per_hour * $validated['duration_hours'];

        try {
            $booking = DB::transaction(function () use (
                $request,
                $validated,
                $field,
                $end,
                $totalPrice
            ) {
                $booking = Booking::create([
                    'booking_code' => 'BK-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
                    'user_id' => $request->user()->id,
                    'field_id' => $field->id,
                    'booking_date' => $validated['booking_date'],
                    'start_time' => $validated['start_time'],
                    'end_time' => $end->format('H:i:s'),
                    'duration_hours' => $validated['duration_hours'],
                    'total_price' => $totalPrice,
                    'status' => 'pending',
                    'expires_at' => now()->addMinutes(15),
                ]);

                BookingStatusLog::create([
                    'booking_id' => $booking->id,
                    'user_id' => $request->user()->id,
                    'old_status' => null,
                    'new_status' => 'pending',
                    'note' => 'Booking dibuat.',
                ]);

                return $booking;
            });

            return response()->json([
                'status' => 'success',
                'message' => 'Booking berhasil dibuat. Silakan selesaikan pembayaran dalam 15 menit.',
                'data' => $booking->load('field.sport'),
            ], 201);

        } catch (QueryException $e) {
            if (
                $e->getCode() === '23P01' &&
                str_contains($e->getMessage(), 'bookings_no_overlap')
            ) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Jadwal lapangan sudah dipesan. Silakan pilih waktu lain.',
                ], 409);
            }

            throw $e;
        }
    }

    // Menampilkan seluruh riwayat booking milik pengguna yang login.
    public function myBookings(Request $request): JsonResponse
    {
        $bookings = Booking::query()
            ->where('user_id', $request->user()->id)
            ->with(['field.sport', 'payment'])
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'status' => 'success',
            'message' => 'Riwayat booking berhasil diambil.',
            'data' => $bookings,
        ]);
    }

    // Menampilkan detail booking milik pengguna yang login.
    public function show(Request $request, int $id): JsonResponse
    {
        $booking = Booking::query()
            ->where('user_id', $request->user()->id)
            ->whereKey($id)
            ->with([
                'field.sport',
                'payment',
                'statusLogs' => function ($query) {
                    $query->orderBy('id');
                },
            ])
            ->first();

        if (!$booking) {
            return response()->json([
                'status' => 'error',
                'message' => 'Booking tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Detail booking berhasil diambil.',
            'data' => $booking,
        ]);
    }

    public function cancel(Request $request, int $id): JsonResponse
    {
        $booking = DB::transaction(function () use ($request, $id): ?Booking {
            $booking = Booking::query()
                ->whereKey($id)
                ->where('user_id', $request->user()->id)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                return null;
            }

            if ($booking->status !== 'pending') {
                throw ValidationException::withMessages([
                    'status' => ['Hanya booking pending yang dapat dibatalkan.'],
                ]);
            }

            if ($booking->payment()->where('status', 'success')->exists()) {
                throw ValidationException::withMessages([
                    'status' => ['Booking dengan pembayaran sukses tidak dapat dibatalkan.'],
                ]);
            }

            $booking->update(['status' => 'cancelled']);

            BookingStatusLog::create([
                'booking_id' => $booking->id,
                'user_id' => $request->user()->id,
                'old_status' => 'pending',
                'new_status' => 'cancelled',
                'note' => 'Booking dibatalkan oleh customer.',
            ]);

            return $booking;
        });

        if (!$booking) {
            return response()->json([
                'status' => 'error',
                'message' => 'Booking tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Booking berhasil dibatalkan.',
            'data' => $booking->refresh(),
        ]);
    }
}