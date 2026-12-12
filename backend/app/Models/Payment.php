<?php

namespace App\Models;

use App\Models\Concerns\SerializesDatesInJakarta;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use SerializesDatesInJakarta;
    protected $fillable = [
        'booking_id',
        'payment_method',
        'amount',
        'status',
        'reference_code',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'paid_at' => 'datetime',
        ];
    }

    public function booking(): BelongsTo
    {
        return $this->belongsTo(Booking::class);
    }
}
