<?php

namespace Database\Seeders;

use App\Models\Field;
use App\Models\Sport;
use Illuminate\Database\Seeder;

class FieldSeeder extends Seeder
{
    public function run(): void
    {
        $futsal = Sport::firstOrCreate(
            ['slug' => 'futsal'],
            ['name' => 'Futsal', 'description' => 'Lapangan futsal indoor berkualitas']
        );

        $badminton = Sport::firstOrCreate(
            ['slug' => 'badminton'],
            ['name' => 'Badminton', 'description' => 'Lapangan bulu tangkis standar internasional']
        );

        $padel = Sport::firstOrCreate(
            ['slug' => 'padel'],
            ['name' => 'Padel', 'description' => 'Lapangan padel modern dengan pencahayaan optimal']
        );

        $fields = [
            [
                'sport_id' => $futsal->id,
                'name' => 'Futsal A1',
                'description' => 'Lapangan futsal rumput sintetis standar FIFA.',
                'price_per_hour' => 150000,
                'is_active' => true,
            ],
            [
                'sport_id' => $futsal->id,
                'name' => 'Futsal A2',
                'description' => 'Lapangan futsal lantai vinyl indoor.',
                'price_per_hour' => 135000,
                'is_active' => true,
            ],
            [
                'sport_id' => $badminton->id,
                'name' => 'Badminton B1',
                'description' => 'Lapangan badminton karpet standar BWF.',
                'price_per_hour' => 75000,
                'is_active' => true,
            ],
            [
                'sport_id' => $padel->id,
                'name' => 'Padel D1',
                'description' => 'Lapangan padel kaca panoramic indoor.',
                'price_per_hour' => 250000,
                'is_active' => true,
            ],
        ];

        foreach ($fields as $field) {
            Field::firstOrCreate(
                ['name' => $field['name']],
                $field
            );
        }
    }
}