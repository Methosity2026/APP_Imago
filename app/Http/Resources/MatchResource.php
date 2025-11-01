<?php

declare(strict_types=1);

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin array */
class MatchResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // The upstream returns fields like Alias, Avatar_Link, etc.
        // Normalize to the structure our frontend expects.
        $compatibility = (string)($this['Match_Imago'] ?? '0');
        $compatibility = rtrim($compatibility, '%');

        return [
            'id' => $this['Match_ID'] ?? null,
            'alias' => $this['Alias'] ?? null,
            'avatar' => $this['Avatar_Link'] ?? null,
            'age' => $this['Age'] ?? null,
            'homeTown' => $this['HomeTown'] ?? null,
            'distance' => [
                'value' => $this['Distance'] ?? null,
                'measure' => $this['DistanceMeasure'] ?? null,
                'color' => $this['DistanceColor'] ?? null,
            ],
            'intro' => $this['ATT_Intro'] ?? null,
            'isFavorite' => (bool)($this['InFavorite'] ?? false),
            'chat' => [
                'enabled' => (bool)($this['ChatButton'] ?? false),
                'joinHash' => $this['JoinHash'] ?? null,
            ],
            'compatibilityScore' => is_numeric($compatibility) ? (float)$compatibility : null,
        ];
    }
}



