<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use Carbon\CarbonImmutable;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ReportController extends Controller
{
    public function dashboard(): JsonResponse
    {
        $bookingCounts = Booking::query()
            ->selectRaw('COUNT(*) AS total_bookings')
            ->selectRaw("COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS pending_bookings", ['pending'])
            ->selectRaw("COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS confirmed_bookings", ['confirmed'])
            ->selectRaw("COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS completed_bookings", ['completed'])
            ->selectRaw("COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS cancelled_bookings", ['cancelled'])
            ->selectRaw("COALESCE(SUM(CASE WHEN status = ? THEN 1 ELSE 0 END), 0) AS expired_bookings", ['expired'])
            ->first();

        $successfulPayments = Payment::query()
            ->where('status', 'success')
            ->selectRaw('COUNT(*) AS successful_payments')
            ->selectRaw('COALESCE(SUM(amount), 0) AS total_revenue')
            ->first();

        return response()->json([
            'status' => 'success',
            'data' => [
                'total_bookings' => (int) $bookingCounts->total_bookings,
                'pending_bookings' => (int) $bookingCounts->pending_bookings,
                'confirmed_bookings' => (int) $bookingCounts->confirmed_bookings,
                'completed_bookings' => (int) $bookingCounts->completed_bookings,
                'cancelled_bookings' => (int) $bookingCounts->cancelled_bookings,
                'expired_bookings' => (int) $bookingCounts->expired_bookings,
                'successful_payments' => (int) $successfulPayments->successful_payments,
                'total_revenue' => (int) $successfulPayments->total_revenue,
            ],
        ]);
    }

    public function revenue(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'start_date' => ['required', 'date_format:Y-m-d'],
            'end_date' => ['required', 'date_format:Y-m-d', 'after_or_equal:start_date'],
        ]);

        $timezone = config('app.timezone');
        $start = CarbonImmutable::createFromFormat('!Y-m-d', $filters['start_date'], $timezone);
        $endExclusive = CarbonImmutable::createFromFormat('!Y-m-d', $filters['end_date'], $timezone)
            ->addDay();

        $payments = $this->successfulPaymentsInRange($start, $endExclusive);

        $summary = (clone $payments)
            ->selectRaw('COUNT(payments.id) AS successful_transactions')
            ->selectRaw('COALESCE(SUM(payments.amount), 0) AS total_revenue')
            ->first();

        $byField = (clone $payments)
            ->join('fields', 'fields.id', '=', 'bookings.field_id')
            ->select('fields.id', 'fields.name')
            ->selectRaw('COUNT(payments.id) AS successful_transactions')
            ->selectRaw('COALESCE(SUM(payments.amount), 0) AS revenue')
            ->groupBy('fields.id', 'fields.name')
            ->orderBy('fields.name')
            ->get()
            ->map(fn ($row) => [
                'field_id' => (int) $row->id,
                'field_name' => $row->name,
                'successful_transactions' => (int) $row->successful_transactions,
                'revenue' => (int) $row->revenue,
            ]);

        $bySport = (clone $payments)
            ->join('fields', 'fields.id', '=', 'bookings.field_id')
            ->join('sports', 'sports.id', '=', 'fields.sport_id')
            ->select('sports.id', 'sports.name')
            ->selectRaw('COUNT(payments.id) AS successful_transactions')
            ->selectRaw('COALESCE(SUM(payments.amount), 0) AS revenue')
            ->groupBy('sports.id', 'sports.name')
            ->orderBy('sports.name')
            ->get()
            ->map(fn ($row) => [
                'sport_id' => (int) $row->id,
                'sport_name' => $row->name,
                'successful_transactions' => (int) $row->successful_transactions,
                'revenue' => (int) $row->revenue,
            ]);

        return response()->json([
            'status' => 'success',
            'data' => [
                'start_date' => $filters['start_date'],
                'end_date' => $filters['end_date'],
                'timezone' => $timezone,
                'successful_transactions' => (int) $summary->successful_transactions,
                'total_revenue' => (int) $summary->total_revenue,
                'revenue_by_field' => $byField,
                'revenue_by_sport' => $bySport,
            ],
        ]);
    }

    public function payments(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'status' => [
                'sometimes',
                'nullable',
                Rule::in(['pending', 'success', 'failed']),
            ],
            'payment_date' => ['sometimes', 'nullable', 'date_format:Y-m-d'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $payments = Payment::query()
            ->select([
                'id',
                'booking_id',
                'payment_method',
                'amount',
                'status',
                'reference_code',
                'paid_at',
                'created_at',
            ])
            ->with([
                'booking:id,booking_code,user_id,field_id,booking_date,start_time,end_time,status,total_price',
                'booking.user:id,name,email',
                'booking.field:id,sport_id,name',
                'booking.field.sport:id,name',
            ])
            ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
            ->when($filters['payment_date'] ?? null, function ($query, $date) {
                $start = $this->startOfDay($date);

                return $query
                    ->where('created_at', '>=', $start)
                    ->where('created_at', '<', $start->addDay());
            })
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate((int) ($filters['per_page'] ?? 15));

        return response()->json([
            'status' => 'success',
            'data' => $payments,
        ]);
    }

    private function successfulPaymentsInRange(
        CarbonImmutable $start,
        CarbonImmutable $endExclusive
    ): Builder {
        return DB::table('payments')
            ->join('bookings', 'bookings.id', '=', 'payments.booking_id')
            ->where('payments.status', 'success')
            ->whereNotNull('payments.paid_at')
            ->where('payments.paid_at', '>=', $start)
            ->where('payments.paid_at', '<', $endExclusive);
    }

    private function startOfDay(string $date): CarbonImmutable
    {
        return CarbonImmutable::createFromFormat('!Y-m-d', $date, config('app.timezone'));
    }
}
