<?php

namespace App\Http\Controllers;

use App\Models\ChatMessage;
use App\Models\Room;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Chat API endpoints integrated into the Go-Imago backend.
 */
class ChatApiController extends Controller
{
    public function resetChatCounter(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
        ]);

        $username = $request->username;
        $changes = Room::where('username', $username)->update(['message_count' => 0]);

        return [
            'success' => true,
            'reset_room_count' => $changes,
        ];
    }

    /**
     * Send a message to a chat room.
     * 
     * Note: Rooms are managed by Imago API, not stored locally.
     * We only store messages locally and use the JoinHash (room hash) to link them.
     */
    public function sendMessage(Request $request)
    {
        $request->validate([
            'hash' => 'required|string',
            'message' => 'required|string',
            'sender' => 'required|string',
            'uuid' => 'nullable|string',
        ]);

        $hash = $request->hash;
        $message = $request->message;
        $sender = $request->sender;
        $uuid = $request->get('uuid', Str::uuid()->toString());

        // Save message directly with room_hash (JoinHash from Imago)
        // No local Room model required - rooms are managed by Imago API
        $chatMessage = ChatMessage::create([
            'room' => $hash,
            'room_hash' => $hash,
            'uuid' => $uuid,
            'sender' => $sender,
            'message' => $message,
        ]);

        // Publish to PieSocket for real-time delivery
        // Note: PieSocket publish API requires key+secret in body (not Bearer token)
        $curl = curl_init();

        $post_fields = [
            'key' => config('services.piesocket.key'),
            'secret' => config('services.piesocket.secret'),
            'roomId' => $hash,
            'message' => [
                'event' => 'new_message',
                'data' => [
                    'uuid' => $uuid,
                    'sender' => $sender,
                    'message' => $message,
                ],
            ],
        ];

        $cluster = config('services.piesocket.cluster');

        curl_setopt_array($curl, [
            CURLOPT_URL => "https://{$cluster}.piesocket.com/api/publish",
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CUSTOMREQUEST => 'POST',
            CURLOPT_POSTFIELDS => json_encode($post_fields),
            CURLOPT_HTTPHEADER => [
                'Content-Type: application/json',
            ],
            CURLOPT_SSL_VERIFYPEER => false,
        ]);

        $response = curl_exec($curl);
        $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);

            return response()->json([
                'success' => true,
                'message' => $chatMessage,
            'debug_socket' => [
                'code' => $httpCode,
                'response' => $response
            ]
            ], 200);
        }

    public function listMessages(Request $request)
    {
        $hash = $request->query('hash');

        if (empty($hash)) {
            return response()->json([
                'success' => false,
                'error' => 'Missing hash parameter',
            ], 422);
        }

        $messages = ChatMessage::where('room_hash', $hash)
            ->orderBy('created_at')
            ->get();

        return response()->json([
            'success' => true,
            'messages' => $messages,
        ]);
    }

    /**
     * Creates a room
     * @return array{success: bool, room: Room, join_hash: string}
     */
    public function createRoom(Request $request)
    {
        $request->validate([
            'room' => 'required',
            'username' => 'required',
            'primary_color' => 'nullable|string',
            'secondary_color' => 'nullable|string',
        ]);

        $hash = sha1(Str::random(60) . time());

        $existingRoom = Room::where([
            'room' => $request->room,
            'username' => $request->username,
        ])->first();

        if (!$existingRoom) {
            $room = Room::create([
                'room' => $request->room,
                'owner' => $request->username,
                'username' => $request->username,
                'message_count' => 0,
                'hash' => $hash,
                'primary_chat_color' => $request->primary_color,
                'secondary_chat_color' => $request->secondary_color,
            ]);
        } else {
            $existingRoom->primary_chat_color = $request->primary_color;
            $existingRoom->secondary_chat_color = $request->secondary_color;
            $existingRoom->save();
            $room = $existingRoom;
        }

        return [
            'success' => true,
            'room' => $room,
            'join_hash' => $room->hash,
        ];
    }

    /**
     * Lists all rooms (optionally filter by username)
     */
    public function listRooms(Request $request)
    {
        $user = $request->get('username');

        $roomsQuery = Room::orderBy('id', 'desc');
        if (!empty($user)) {
            $roomsQuery->where('username', $user);
        }
        $rooms = $roomsQuery->paginate(25);

        return $rooms;
    }

    public function suspendRoom(Request $request, Room $room)
    {
        $room->suspended_at = Carbon::now();
        $room->save();
        return $room;
    }

    public function unsuspendRoom(Request $request, Room $room)
    {
        $room->suspended_at = null;
        $room->save();
        return $room;
    }

    public function deleteRoom(Request $request, Room $room)
    {
        $room->delete();
        return ['success' => true];
    }
}


