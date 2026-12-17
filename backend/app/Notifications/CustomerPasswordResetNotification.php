<?php

namespace App\Notifications;

use App\Models\User;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class CustomerPasswordResetNotification extends Notification
{
    public function __construct(public string $token)
    {
    }

    public function via(object $notifiable): array
    {
        if (!($notifiable instanceof User)) {
            return [];
        }

        $isCustomer = User::whereKey($notifiable->getKey())
            ->where('role', User::ROLE_CUSTOMER)
            ->exists();

        return $isCustomer ? ['mail'] : [];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = rtrim((string) config('app.frontend_url'), '/')
            . '/reset-password/'
            . rawurlencode($this->token)
            . '?'
            . http_build_query([
                'email' => $notifiable->getEmailForPasswordReset(),
            ], '', '&', PHP_QUERY_RFC3986);

        return (new MailMessage)
            ->subject('Reset kata sandi Jaguar Space')
            ->line('Kami menerima permintaan untuk mengatur ulang kata sandi akun Jaguar Space Anda.')
            ->action('Atur ulang kata sandi', $url)
            ->line('Tautan ini berlaku selama 60 menit. Jika Anda tidak meminta reset, abaikan email ini.');
    }
}
