<?php

namespace App\Models;

use App\Models\Concerns\SerializesDatesInJakarta;
use App\Notifications\CustomerPasswordResetNotification;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    public const ROLE_ADMIN = 'admin';
    public const ROLE_CUSTOMER = 'customer';

    use SerializesDatesInJakarta;
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isAdmin(): bool
    {
        return $this->role === self::ROLE_ADMIN;
    }

    public function isCustomer(): bool
    {
        return $this->role === self::ROLE_CUSTOMER;
    }

    public function sendPasswordResetNotification($token): void
    {
        $customer = static::whereKey($this->getKey())
            ->where('role', self::ROLE_CUSTOMER)
            ->first();

        if ($customer) {
            $customer->notify(new CustomerPasswordResetNotification($token));
        }
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }
}
