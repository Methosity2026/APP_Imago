<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MatchResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class MatchController extends Controller
{
    /**
     * Proxy the MemberMatches request to the external Imago API and
     * return a normalized payload for the frontend.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'MBR_ID' => ['required', 'integer'],
            'MBR_TOKEN' => ['required', 'string'],
            'UNC' => ['sometimes', 'integer'],
            'OnlyFavorite' => ['sometimes', 'integer'],
        ]);

        $payload = [
            'MBR_ID' => $validated['MBR_ID'],
            'MBR_TOKEN' => $validated['MBR_TOKEN'],
            'UNC' => $validated['UNC'] ?? 5,
            'OnlyFavorite' => $validated['OnlyFavorite'] ?? 0,
        ];

        $baseUrl = config('services.imago.base_url');
        $apiKey = config('services.imago.api_key');

        if (empty($apiKey) || empty($baseUrl)) {
            return response()->json([
                'error' => 'Imago service not configured. Missing IMAGO_API_KEY or IMAGO_BASE_URL.',
            ], 500);
        }

        $response = Http::timeout(20)
            ->withHeaders(['AUTH' => $apiKey])
            ->acceptJson()
            ->asJson()
            ->post(rtrim($baseUrl, '/') . '/MemberMatches', $payload);

        if ($response->failed()) {
            return response()->json([
                'error' => 'Failed to fetch matches from provider.',
                'status' => $response->status(),
                'message' => $response->json('message') ?? $response->body(),
            ], 502);
        }

        $data = $response->json();

        // Normalize using resource collection
        return response()->json(MatchResource::collection($data));
    }
}



