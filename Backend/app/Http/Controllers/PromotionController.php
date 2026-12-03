<?php

namespace App\Http\Controllers;

use App\Models\Promotion;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class PromotionController extends Controller
{
    public function index(): JsonResponse
    {
        $promotions = Promotion::orderBy('created_at', 'desc')->get();
        return response()->json([
            'success' => true,
            'data' => $promotions,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => 'required|string|max:50|unique:promotions,code',
            'title' => 'nullable|string|max:255',
            'discount_percent' => 'nullable|integer|min:0|max:100',
            'is_free_ship' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
            'expires_at' => 'nullable|date',
        ]);

        $validated['code'] = strtoupper(trim($validated['code']));
        $validated['discount_percent'] = $validated['discount_percent'] ?? 0;
        $validated['is_free_ship'] = $validated['is_free_ship'] ?? false;
        $validated['is_active'] = $validated['is_active'] ?? true;

        $promotion = Promotion::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Promotion created successfully',
            'data' => $promotion,
        ], 201);
    }

    public function update(Request $request, $id): JsonResponse
    {
        $promotion = Promotion::findOrFail($id);

        $validated = $request->validate([
            'code' => 'sometimes|required|string|max:50|unique:promotions,code,' . $id,
            'title' => 'nullable|string|max:255',
            'discount_percent' => 'nullable|integer|min:0|max:100',
            'is_free_ship' => 'nullable|boolean',
            'is_active' => 'nullable|boolean',
            'expires_at' => 'nullable|date',
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        $promotion->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Promotion updated successfully',
            'data' => $promotion,
        ]);
    }

    public function destroy($id): JsonResponse
    {
        $promotion = Promotion::findOrFail($id);
        $promotion->delete();

        return response()->json([
            'success' => true,
            'message' => 'Promotion deleted successfully',
        ]);
    }

    public function validateCode(Request $request): JsonResponse
    {
        $request->validate([
            'code' => 'required|string',
        ]);

        $code = strtoupper(trim($request->input('code')));
        $promotion = Promotion::where('code', $code)
            ->where('is_active', true)
            ->first();

        if (!$promotion) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid or inactive promotion code.',
            ], 404);
        }

        if ($promotion->expires_at && $promotion->expires_at->isPast()) {
            return response()->json([
                'success' => false,
                'message' => 'This promotion code has expired.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'data' => $promotion,
        ]);
    }
}
