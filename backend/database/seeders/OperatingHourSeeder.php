<?php

namespace Database\Seeders;

use App\Models\Field;
use App\Models\OperatingHour;
use Illuminate\Database\Seeder;

class OperatingHourSeeder extends Seeder
{
    public function run(): void
    {
        $fields = Field::all();

        foreach ($fields as $field) {
            for ($day = 1; $day <= 7; $day++) {
                OperatingHour::updateOrCreate(
                    [
                        'field_id' => $field->id,
                        'day_of_week' => $day,
                    ],
                    [
                        'open_time' => '08:00:00',
                        'close_time' => '22:00:00',
                        'is_closed' => $day === 7,
                    ]
                );
            }
        }
    }
}
