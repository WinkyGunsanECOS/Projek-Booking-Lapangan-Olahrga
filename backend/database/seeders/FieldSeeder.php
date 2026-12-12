<?php

namespace Database\Seeders;

use App\Models\Field;
use App\Models\Sport;
use Illuminate\Database\Seeder;

class FieldSeeder extends Seeder
{
    public function run(): void
    {
        $sports = [
            [
                'name' => 'Futsal',
                'slug' => 'futsal',
                'description' => 'Olahraga futsal.',
                'fields' => [
                    ['name' => 'Futsal A1', 'price' => 120000],
                    ['name' => 'Futsal A2', 'price' => 120000],
                ],
            ],
            [
                'name' => 'Badminton',
                'slug' => 'badminton',
                'description' => 'Olahraga bulu tangkis.',
                'fields' => [
                    ['name' => 'Badminton B1', 'price' => 60000],
                    ['name' => 'Badminton B2', 'price' => 60000],
                ],
            ],
            [
                'name' => 'Tenis Lapangan',
                'slug' => 'tenis-lapangan',
                'description' => 'Olahraga tenis lapangan.',
                'fields' => [
                    ['name' => 'Tenis C1', 'price' => 100000],
                    ['name' => 'Tenis C2', 'price' => 100000],
                ],
            ],
            [
                'name' => 'Padel',
                'slug' => 'padel',
                'description' => 'Olahraga padel.',
                'fields' => [
                    ['name' => 'Padel D1', 'price' => 180000],
                    ['name' => 'Padel D2', 'price' => 180000],
                ],
            ],
            [
                'name' => 'Basket',
                'slug' => 'basket',
                'description' => 'Olahraga bola basket.',
                'fields' => [
                    ['name' => 'Basket E1', 'price' => 150000],
                ],
            ],
        ];

        foreach ($sports as $sportData) {
            $sport = Sport::updateOrCreate(
                ['slug' => $sportData['slug']],
                [
                    'name' => $sportData['name'],
                    'description' => $sportData['description'],
                ]
            );

            foreach ($sportData['fields'] as $fieldData) {
                Field::updateOrCreate(
                    [
                        'sport_id' => $sport->id,
                        'name' => $fieldData['name'],
                    ],
                    [
                        'description' => 'Lapangan ' . $fieldData['name'],
                        'price_per_hour' => $fieldData['price'],
                        'is_active' => true,
                    ]
                );
            }
        }
    }
}
