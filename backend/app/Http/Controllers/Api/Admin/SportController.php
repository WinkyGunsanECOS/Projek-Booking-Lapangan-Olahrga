<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\Response;

class SportController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => Sport::query()
                ->withCount('fields')
                ->orderBy('name')
                ->get(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $sport = Sport::create($request->validate($this->rules()));

        return response()->json([
            'status' => 'success',
            'data' => $sport,
        ], 201);
    }

    public function show(Sport $sport): JsonResponse
    {
        return response()->json([
            'status' => 'success',
            'data' => $sport->loadCount('fields'),
        ]);
    }

    public function update(Request $request, Sport $sport): JsonResponse
    {
        $sport->update($request->validate($this->rules($sport)));

        return response()->json([
            'status' => 'success',
            'data' => $sport->refresh()->loadCount('fields'),
        ]);
    }

    public function destroy(Sport $sport): Response
    {
        $deleted = DB::transaction(function () use ($sport): bool {
            $lockedSport = Sport::query()
                ->whereKey($sport->getKey())
                ->lockForUpdate()
                ->firstOrFail();

            if ($lockedSport->fields()->exists()) {
                return false;
            }

            $lockedSport->delete();

            return true;
        });

        if (!$deleted) {
            return response()->json([
                'status' => 'error',
                'message' => 'Olahraga tidak dapat dihapus karena masih memiliki lapangan.',
            ], 409);
        }

        return response()->noContent();
    }

    private function rules(?Sport $sport = null): array
    {
        return [
            'name' => $sport
                ? ['sometimes', 'required', 'string', 'max:255']
                : ['required', 'string', 'max:255'],
            'slug' => [
                ...($sport ? ['sometimes'] : []),
                'required',
                'string',
                'alpha_dash',
                'max:255',
                Rule::unique('sports', 'slug')->ignore($sport?->getKey()),
            ],
            'description' => ['sometimes', 'nullable', 'string'],
        ];
    }
}
