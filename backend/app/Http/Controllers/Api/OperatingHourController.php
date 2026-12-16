<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Field;
use App\Models\OperatingHour;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class OperatingHourController extends Controller
{
    // Menampilkan semua jam operasional.
    public function index(): JsonResponse
    {
        $operatingHours = OperatingHour::with('field:id,name')
            ->orderBy('field_id')
            ->orderBy('day_of_week')
            ->get();

        return response()->json([
            'status' => 'success',
            'data' => $operatingHours,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'field_id' => ['required', 'integer', 'exists:fields,id'],
            'day_of_week' => ['required', 'integer', 'between:1,7'],
            ...$this->hourRules(),
        ]);

        if ($this->hasInvalidTimeRange($validated)) {
            return $this->invalidTimeRangeResponse();
        }

        $operatingHour = DB::transaction(function () use ($validated): ?OperatingHour {
            $field = Field::query()
                ->whereKey($validated['field_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ($field->operatingHours()
                ->where('day_of_week', $validated['day_of_week'])
                ->exists()) {
                return null;
            }

            $created = $field->operatingHours()->create(
                $this->hourValues($validated)
                    + ['day_of_week' => $validated['day_of_week']]
            );

            $this->syncHolidayAcrossAllFields((int) $validated['day_of_week'], $validated);

            return $created;
        });

        if (!$operatingHour) {
            return response()->json([
                'status' => 'error',
                'message' => 'Jadwal untuk lapangan dan hari tersebut sudah tersedia.',
            ], 409);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Jam operasional berhasil ditambahkan.',
            'data' => $operatingHour,
        ], 201);
    }

    // Memperbarui jam operasional lapangan berdasarkan hari (sekaligus sinkronisasi hari libur ke semua lapangan).
    public function update(Request $request, int $fieldId, int $day): JsonResponse
    {
        if ($day < 1 || $day > 7) {
            return response()->json([
                'status' => 'error',
                'message' => 'Hari harus bernilai 1 sampai 7.',
            ], 422);
        }

        $validated = $request->validate($this->hourRules());

        if ($this->hasInvalidTimeRange($validated)) {
            return $this->invalidTimeRangeResponse();
        }

        $operatingHour = DB::transaction(function () use ($fieldId, $day, $validated): ?OperatingHour {
            $field = Field::query()
                ->whereKey($fieldId)
                ->lockForUpdate()
                ->first();

            if (!$field) {
                return null;
            }

            $updated = $field->operatingHours()->updateOrCreate(
                ['day_of_week' => $day],
                $this->hourValues($validated)
            );

            $this->syncHolidayAcrossAllFields($day, $validated);

            return $updated;
        });

        if (!$operatingHour) {
            return response()->json([
                'status' => 'error',
                'message' => 'Lapangan tidak ditemukan.',
            ], 404);
        }

        return response()->json([
            'status' => 'success',
            'message' => 'Jam operasional berhasil diperbarui.',
            'data' => $operatingHour,
        ]);
    }

    private function syncHolidayAcrossAllFields(int $day, array $validated): void
    {
        $allFieldIds = Field::query()->pluck('id');

        foreach ($allFieldIds as $id) {
            if ($validated['is_closed']) {
                OperatingHour::query()->updateOrCreate(
                    ['field_id' => $id, 'day_of_week' => $day],
                    [
                        'open_time' => null,
                        'close_time' => null,
                        'is_closed' => true,
                    ]
                );
            } else {
                $existing = OperatingHour::query()
                    ->where('field_id', $id)
                    ->where('day_of_week', $day)
                    ->first();

                if ($existing && $existing->is_closed) {
                    $existing->update([
                        'open_time' => $validated['open_time'] ?? '08:00',
                        'close_time' => $validated['close_time'] ?? '22:00',
                        'is_closed' => false,
                    ]);
                }
            }
        }
    }

    private function hourRules(): array
    {
        return [
            'open_time' => [
                'nullable',
                'required_unless:is_closed,true',
                'date_format:H:i',
            ],
            'close_time' => [
                'nullable',
                'required_unless:is_closed,true',
                'date_format:H:i',
            ],
            'is_closed' => ['required', 'boolean'],
        ];
    }

    private function hasInvalidTimeRange(array $validated): bool
    {
        return !$validated['is_closed'] &&
            $validated['open_time'] >= $validated['close_time'];
    }

    private function invalidTimeRangeResponse(): JsonResponse
    {
        return response()->json([
            'status' => 'error',
            'message' => 'Jam tutup harus setelah jam buka.',
        ], 422);
    }

    private function hourValues(array $validated): array
    {
        return [
            'open_time' => $validated['is_closed'] ? null : $validated['open_time'],
            'close_time' => $validated['is_closed'] ? null : $validated['close_time'],
            'is_closed' => $validated['is_closed'],
        ];
    }
}