<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;

class PromoteUserToAdmin extends Command
{
    protected $signature = 'users:promote-admin {email : Email akun yang akan diberi role admin}';

    protected $description = 'Promosikan akun yang dipilih secara eksplisit menjadi admin';

    public function handle(): int
    {
        $user = User::query()
            ->where('email', $this->argument('email'))
            ->first();

        if (!$user) {
            $this->error('Akun dengan email tersebut tidak ditemukan.');

            return self::FAILURE;
        }

        if ($user->isAdmin()) {
            $this->info('Akun tersebut sudah memiliki role admin.');

            return self::SUCCESS;
        }

        if (!$this->confirm("Jadikan {$user->email} sebagai admin?")) {
            $this->info('Tidak ada perubahan yang dilakukan.');

            return self::SUCCESS;
        }

        $user->forceFill([
            'role' => User::ROLE_ADMIN,
        ])->save();

        $this->info('Role admin berhasil diberikan.');

        return self::SUCCESS;
    }
}
