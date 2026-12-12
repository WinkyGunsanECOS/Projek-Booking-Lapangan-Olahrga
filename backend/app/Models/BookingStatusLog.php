<?php

namespace App\Models;

use App\Models\Concerns\SerializesDatesInJakarta;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class BookingStatusLog extends Model
{
    use SerializesDatesInJakarta;
    protected $fillable = [
        'booking_id',
        'user_id',
        'old_status',
        'new_status',
        'note',
    ];

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
