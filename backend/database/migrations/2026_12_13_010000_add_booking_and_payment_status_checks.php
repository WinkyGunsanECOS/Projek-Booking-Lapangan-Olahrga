<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement("
            ALTER TABLE bookings
            ADD CONSTRAINT bookings_status_allowed_check
            CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed', 'expired'))
            NOT VALID
        ");

        DB::statement("
            ALTER TABLE payments
            ADD CONSTRAINT payments_status_allowed_check
            CHECK (status IN ('pending', 'success', 'failed'))
            NOT VALID
        ");
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement('ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_status_allowed_check');
        DB::statement('ALTER TABLE payments DROP CONSTRAINT IF EXISTS payments_status_allowed_check');
    }
};
