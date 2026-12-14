<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Field;
use App\Models\Sport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FieldController extends Controller
{
    public function sports(): JsonResponse
    {
        $sports = Sport::withCount([
            'fields' => fn ($q) => $q->where('is_active', true),
        ])->get();

        return response()->json([
            'status' => 'ok',
            'data' => $sports,
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $query = Field::with('sport')->where('is_active', true);

        if ($request->filled('sport')) {
            $query->whereHas('sport', function ($q) use ($request) {
                $q->where('slug', $request->sport)
                  ->orWhere('name', $request->sport);
            });
        }

        if ($request->filled('max_price')) {
            $query->where('price_per_hour', '<=', (int) $request->max_price);
        }

        return response()->json([
            'status' => 'ok',
            'data' => $query->get(),
        ]);
    }
}