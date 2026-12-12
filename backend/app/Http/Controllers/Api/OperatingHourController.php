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

            return $field->operatingHours()->create(
                $this->hourValues($validated)
                    + ['day_of_week' => $validated['day_of_week']]
            );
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

    // Memperbarui jam operasional lapangan berdasarkan hari.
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

            return $field->operatingHours()->updateOrCreate(
                ['day_of_week' => $day],
                $this->hourValues($validated)
            );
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
