<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\BookingStatusLog;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => [
                'sometimes',
                'nullable',
                Rule::in(['pending', 'confirmed', 'completed', 'expired', 'cancelled']),
            ],
            'booking_date' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'field_id' => ['sometimes', 'nullable', 'integer', 'exists:fields,id'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $bookings = Booking::query()
            ->with($this->bookingRelations())
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['booking_date'] ?? null, fn ($query, $date) => $query->whereDate('booking_date', $date))
            ->when($filters['field_id'] ?? null, fn ($query, $fieldId) => $query->where('field_id', $fieldId))
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15));

        return response()->json([
            'status' => 'success',
            'data' => $bookings,
        ]);
    }

    public function show(Booking $booking): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $booking->load($this->bookingRelations()),
        ]);
    }

    public function updateStatus(Request $request, Booking $booking): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(['cancelled', 'completed'])],
        ]);

        $updatedBooking = DB::transaction(function () use ($booking, $validated, $request): Booking {
            $lockedBooking = Booking::query()
                ->whereKey($booking->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            $targetStatus = $validated['status'];
            $canCancelPending = $lockedBooking->status === 'pending'
                && $targetStatus === 'cancelled';
            $canCompleteConfirmed = $lockedBooking->status === 'confirmed'
                && $targetStatus === 'completed'
                && $this->bookingHasEnded($lockedBooking);

            if ($canCancelPending && $lockedBooking->payment()->where('status', 'success')->exists()) {
                throw ValidationException::withMessages([
                    'status' => ['Booking dengan pembayaran sukses tidak dapat dibatalkan.'],
                ]);
            }

            if (!$canCancelPending && !$canCompleteConfirmed) {
                throw ValidationException::withMessages([
                    'status' => ['Transisi status booking tidak diperbolehkan.'],
                ]);
            }

            $oldStatus = $lockedBooking->status;
            $lockedBooking->update(['status' => $targetStatus]);

            BookingStatusLog::create([
                'booking_id' => $lockedBooking->id,
                'user_id' => $request->user()->id,
                'old_status' => $oldStatus,
                'new_status' => $targetStatus,
                'note' => $targetStatus === 'cancelled'
                    ? 'Booking dibatalkan oleh admin.'
                    : 'Booking diselesaikan oleh admin.',
            ]);

            return $lockedBooking;
        });

        return response()->json([
            'status' => 'success',
            'message' => 'Status booking berhasil diperbarui.',
            'data' => $updatedBooking->load($this->bookingRelations()),
        ]);
    }

    private function bookingHasEnded(Booking $booking): bool
    {
        $endTime = Carbon::parse(
            $booking->booking_date->toDateString() . ' ' . $booking->end_time,
            config('app.timezone')
        );

        return $endTime->lessThanOrEqualTo(now());
    }

    private function bookingRelations(): array
    {
        return [
            'user:id,name,email',
            'field:id,sport_id,name',
            'field.sport:id,name',
            'payment:id,booking_id,payment_method,amount,status,reference_code,paid_at',
            'statusLogs' => fn ($query) => $query
                ->with('user:id,name,email')
                ->orderBy('id'),
        ];
    }
}
