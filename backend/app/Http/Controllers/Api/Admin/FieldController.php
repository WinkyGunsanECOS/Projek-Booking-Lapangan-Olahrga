<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Field;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

class FieldController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => Field::query()
                ->with('sport')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'sport_id' => ['required', 'integer', 'exists:sports,id'],
            'name' => ['required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'price_per_hour' => ['required', 'integer', 'min:0'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $field = Field::create($validated + ['is_active' => true]);

        return response()->json([
            'status' => 'success',
            'data' => $field->load('sport'),
        ], 201);
    }

    public function show(Field $field): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $field->load('sport'),
        ]);
    }

    public function update(Request $request, Field $field): JsonResponse
    {
        $validated = $request->validate([
            'sport_id' => ['sometimes', 'required', 'integer', 'exists:sports,id'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'price_per_hour' => ['sometimes', 'required', 'integer', 'min:0'],
            'image_url' => ['sometimes', 'nullable', 'url', 'max:255'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $field->update($validated);

        return response()->json([
            'status' => 'success',
            'data' => $field->refresh()->load('sport'),
        ]);
    }

    public function destroy(Field $field): Response
    {
        $deleted = DB::transaction(function () use ($field): bool {
            $lockedField = Field::query()
                ->whereKey($field->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedField->bookings()->exists()) {
                return false;
            }

            $lockedField->delete();

            return true;
        });

        if (!$deleted) {
            return response()->json([
                'status' => 'error',
                'message' => 'Lapangan tidak dapat dihapus karena memiliki riwayat booking.',
            ], 409);
        }

        return response()->noContent();
    }
}
