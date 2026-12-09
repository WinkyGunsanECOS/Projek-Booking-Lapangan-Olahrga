<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('fields', function (Blueprint $table) {
        $table->id();
        $table->foreignId('sport_id')->constrained('sports')->onDelete('cascade');
        $table->string('name'); // Contoh: Futsal A1, Padel D1
        $table->text('description')->nullable();
        $table->unsignedInteger('price_per_hour'); // Tarif per jam (misal: 150000)
        $table->string('image_url')->nullable();
        $table->boolean('is_active')->default(true);
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fields');
    }
};
