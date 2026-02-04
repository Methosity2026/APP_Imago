<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\MatchResource;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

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

        // Handle NULL or non-array responses
        if (!is_array($data)) {
            Log::warning('Imago MemberMatches returned non-array', ['data' => $data]);
            return response()->json([]);
        }

        // Debug: log upstream keys to identify the correct member-id field for chat requests.
        // Safe: do NOT log tokens; only log keys and a few numeric candidates.
        if (config('app.debug') && isset($data[0]) && is_array($data[0])) {
            $first = $data[0];
            $candidates = [];
            foreach (['MBR_ID', 'Match_ID', 'Guess', 'Guest', 'Member_ID', 'MemberId', 'Profile_ID'] as $k) {
                if (array_key_exists($k, $first)) {
                    $candidates[$k] = $first[$k];
                }
            }
            Log::info('Imago MemberMatches sample keys', [
                'keys' => array_slice(array_keys($first), 0, 60),
                'candidates' => $candidates,
            ]);
        }

        // Normalize using resource collection
        return response()->json(MatchResource::collection($data));
    }
}



