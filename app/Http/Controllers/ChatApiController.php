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

    public function sendMessage(Request $request)
    {
        $request->validate([
            'hash' => 'required',
            'message' => 'required|string',
            'sender' => 'nullable|string',
        ]);

        $room = Room::where('hash', $request->hash)->firstOrFail();

        $message = $request->message;
        // Use provided sender, fallback to room username if not provided
        $sender = $request->get('sender', $room->username);

        $chatMessage = new ChatMessage();
        $chatMessage->room = $room->room;
        $chatMessage->room_hash = $room->hash;
        $chatMessage->uuid = $request->get('uuid');
        $chatMessage->sender = $sender;
        $chatMessage->message = $request->message;
        $chatMessage->save();

        $curl = curl_init();

        $post_fields = [
            'key' => env('PIEHOST_KEY'),
            'secret' => env('PIEHOST_SECRET'),
            'roomId' => $room->hash,
            'message' => [
                'event' => 'new_message',
                'data' => [
                    'uuid' => $request->get('uuid'),
                    'sender' => $sender,
                    'message' => $message,
                ],
            ],
        ];

        curl_setopt_array($curl, [
            CURLOPT_URL => 'https://s14454.nyc1.piesocket.com/api/publish',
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

        if ($room) {
            $room->message_count++;
            $room->save();
        }

        // Always return success if message saved to DB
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


