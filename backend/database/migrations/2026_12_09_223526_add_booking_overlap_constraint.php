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

        DB::statement('CREATE EXTENSION IF NOT EXISTS btree_gist');

        DB::statement("
            ALTER TABLE bookings
            ADD CONSTRAINT bookings_no_overlap
            EXCLUDE USING gist (
                field_id WITH =,
                booking_date WITH =,
                tsrange(
                    (booking_date + start_time),
                    (booking_date + end_time),
                    '[)'
                ) WITH &&
            )
            WHERE (status IN ('pending', 'confirmed'))
        ");
    }

    public function down(): void
    {
        if (DB::connection()->getDriverName() !== 'pgsql') {
            return;
        }

        DB::statement("
            ALTER TABLE bookings
            DROP CONSTRAINT IF EXISTS bookings_no_overlap
        ");
    }
};
