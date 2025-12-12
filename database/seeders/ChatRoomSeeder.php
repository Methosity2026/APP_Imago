<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Models\Room;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class ChatRoomSeeder extends Seeder
{
    /**
     * Seed sample chat rooms for local testing.
     */
    public function run(): void
    {
        $roomDefinitions = [
            ['room' => 'Sarah Johnson', 'username' => 'sarah', 'primary' => '#3b82f6', 'secondary' => '#ecf2ff', 'messages' => 3],
            ['room' => 'Mike Chen', 'username' => 'mike', 'primary' => '#10b981', 'secondary' => '#d1fae5', 'messages' => 0],
            ['room' => 'Emma Wilson', 'username' => 'emma', 'primary' => '#8b5cf6', 'secondary' => '#ede9fe', 'messages' => 1],
            ['room' => 'David Brown', 'username' => 'david', 'primary' => '#f59e0b', 'secondary' => '#fef3c7', 'messages' => 0],
            ['room' => 'Lisa Garcia', 'username' => 'lisa', 'primary' => '#ef4444', 'secondary' => '#fee2e2', 'messages' => 2],
        ];

        foreach ($roomDefinitions as $definition) {
            Room::updateOrCreate(
                [
                    'room' => $definition['room'],
                    'username' => $definition['username'],
                ],
                [
                    'owner' => $definition['username'],
                    'message_count' => $definition['messages'],
                    'hash' => sha1(Str::random(60) . microtime()),
                    'primary_chat_color' => $definition['primary'],
                    'secondary_chat_color' => $definition['secondary'],
                ],
            );
        }
    }
}







