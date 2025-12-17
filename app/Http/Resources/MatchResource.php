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

        // Imago chat requires the other party's MEMBER id (Talkto_MBR), which is not the same as Match_ID.
        // Different upstream payloads may name it differently, so we support common candidates.
        $talktoMbrId = $this['MBR_ID']
            ?? $this['Guess']
            ?? $this['Guest']
            ?? $this['Member_ID']
            ?? $this['MemberId']
            ?? $this['Profile_ID']
            // In some Imago payloads, the only available identifier is Match_ID.
            // We use it as a fallback so Chat_Request can still be executed in environments where Talkto_MBR == Match_ID.
            ?? $this['Match_ID']
            ?? null;

        return [
            'id' => $this['Match_ID'] ?? null,
            'alias' => $this['Alias'] ?? null,
            'avatar' => $this['Avatar_Link'] ?? null,
            'age' => $this['Age'] ?? null,
            'homeTown' => $this['HomeTown'] ?? null,
            'talktoMbrId' => is_numeric($talktoMbrId) ? (int)$talktoMbrId : null,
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



