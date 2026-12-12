<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();

            $table->string('booking_code')->unique();

            $table->foreignId('user_id')
                ->constrained('users')
                ->restrictOnDelete();

            $table->foreignId('field_id')
                ->constrained('fields')
                ->restrictOnDelete();

            $table->date('booking_date');
            $table->time('start_time');
            $table->time('end_time');

            $table->unsignedSmallInteger('duration_hours');
            $table->unsignedBigInteger('total_price');

            $table->string('status')->default('pending');

            $table->timestamp('expires_at')->nullable();

            $table->timestamps();

            $table->index(['field_id', 'booking_date']);
            $table->index(['user_id', 'booking_date']);
            $table->index('status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
