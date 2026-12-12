<?php

namespace App\Console\Commands;

use App\Models\Booking;
use App\Models\BookingStatusLog;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class ExpirePendingBookings extends Command
{
    protected $signature = 'bookings:expire-pending';

    protected $description = 'Mengubah booking pending yang melewati batas pembayaran menjadi expired';

    public function handle(): int
    {
        $expiredCount = 0;

        Booking::query()
            ->where('status', 'pending')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->orderBy('id')
            ->chunkById(100, function ($bookings) use (&$expiredCount) {
                foreach ($bookings as $booking) {
                    DB::transaction(function () use ($booking, &$expiredCount) {
                        $lockedBooking = Booking::query()
                            ->whereKey($booking->id)
                            ->lockForUpdate()
                            ->first();

                        if (
                            !$lockedBooking ||
                            $lockedBooking->status !== 'pending' ||
                            !$lockedBooking->expires_at ||
                            $lockedBooking->expires_at->isFuture()
                        ) {
                            return;
                        }

                        $lockedBooking->update([
                            'status' => 'expired',
                        ]);

                        BookingStatusLog::create([
                            'booking_id' => $lockedBooking->id,
                            'user_id' => null,
                            'old_status' => 'pending',
                            'new_status' => 'expired',
                            'note' => 'Booking kedaluwarsa karena pembayaran tidak diselesaikan dalam 15 menit.',
                        ]);

                        $expiredCount++;
                    });
                }
            });

        $this->info("Jumlah booking yang berhasil di-expire: {$expiredCount}");

        return self::SUCCESS;
    }
}