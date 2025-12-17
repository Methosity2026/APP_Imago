<?php

namespace App\Http\Controllers;

use App\Http\Helpers\CurlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ApiController extends Controller
{
    
    public function getTest(){
        return ["test" => true];
    }

    // Upstream-compatible registration endpoint: echo payload for now
    public function register(Request $request)
    {
        return response()->json([
            'success' => true,
            'message' => 'Payload received',
            'data' => $request->all(),
        ], 201);
    }

    public function postLogin(Request $request){

        $email = $request->get("email");
        $password = $request->get("password");

        $data = json_decode(CurlHelper::post("Validation_Login", [
            "User_Mail" => $email,
            "User_PWD" => $password,
        ]),1);

        \Illuminate\Support\Facades\Log::info('Imago API Login Response:', $data ?? []);

        if(!empty($data) && $data['MBR_Status'] == 1 && !empty($data['MBR_TOKEN'])){
            $expiryTime = time() + (60*60*24*365);
            // IMPORTANT: set path=/ so cookies are sent to /chatrooms, /matches, etc (not just /api/*)
            setcookie("atoken", $data['MBR_TOKEN'], $expiryTime, "/");
            setcookie("aid", $data['MBR_ID'], $expiryTime, "/");
            // Store a best-effort alias for Chat_Request (Imago expects MBR_ALias).
            // We derive it from the email prefix (e.g. AI_Liam@... -> AI_Liam) unless the API provides a value.
            $alias = null;
            if (!empty($data['MBR_ALias'])) {
                $alias = $data['MBR_ALias'];
            } elseif (!empty($email) && is_string($email) && str_contains($email, '@')) {
                $alias = explode('@', $email)[0];
            }
            if (!empty($alias)) {
                setcookie("aalias", (string)$alias, $expiryTime, "/");
            }
        }

        return $data;
    }

    public function getMatches(Request $request){

        $onlyFavorites = $request->get("onlyFavorites",0);

        $token = $_COOKIE['atoken'];
        $mbrId = $_COOKIE['aid'];
        
        return CurlHelper::post("MemberMatches", [
            "MBR_ID" => $mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 5,
            "OnlyFavorite" => $onlyFavorites
        ]);
    }

    public function getMatchProfile(Request $request){

        $matchId = $request->get("matchId", 0);

        $token = $_COOKIE['atoken'];
        $mbrId = $_COOKIE['aid'];

        return CurlHelper::post("Match_Profile", [
            "MBR_ID" => $mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 5,
            "Match_ID" => $matchId
        ]);
    }

    public function getNotifications(){

        $token = $_COOKIE['atoken'];
        $mbrId = $_COOKIE['aid'];

        return CurlHelper::get("MemberNotifications", [
            "MBR_ID" => $mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 5
        ]);

    }

    // Reference data endpoints used by registration/questions flows
    public function getActivities(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Activities");
    }

    public function getLanguage(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Langue");
    }

    public function getRegistration(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Registration_EN");
    }

    public function getSex(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Sex");
    }

    public function getQuestions(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Question_EN");
    }

    // ========== IMAGO CHAT API INTEGRATION ==========

    /**
     * List all member chatrooms from Imago API
     * Returns rooms with status (ForApproval=1, Waiting=2, Active=10, Suspended=20)
     */
    public function getChatList(Request $request)
    {
        $token = $_COOKIE['atoken'] ?? null;
        $mbrId = $_COOKIE['aid'] ?? null;

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::post("ChatList", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Request a chat with a match (from match profile page)
     * Creates rooms for both MBR and Guest
     */
    public function requestChat(Request $request)
    {
        $request->validate([
            'talkto_mbr' => 'required|integer',
            'talkto_alias' => 'required|string',
            'invitation_text' => 'nullable|string',
        ]);

        $token = $_COOKIE['atoken'] ?? null;
        $mbrId = $_COOKIE['aid'] ?? null;

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Get current user's alias from session/cookie if available, fallback to ID
        $mbrAlias = $_COOKIE['aalias'] ?? "User_{$mbrId}";

        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "MBR_ALias" => (string)$mbrAlias,
            "Talkto_MBR" => (int)$request->talkto_mbr,
            "Talkto_Alias" => (string)$request->talkto_alias,
            "InvitationText" => $request->invitation_text ?? "Hi, let's chat!",
        ];

        Log::info('Sending Chat_Request to Imago:', $payload);

        $raw = CurlHelper::post("Chat_Request", $payload);
        $decoded = json_decode($raw, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::error('Chat_Request response decode error: ' . json_last_error_msg());
            Log::error('Raw response: ' . $raw);
        } else {
             Log::info('Chat_Request response:', $decoded);
        }

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Accept a chat invitation
     * Changes room status from ForApproval (1) to Active (10)
     */
    public function acceptChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $_COOKIE['atoken'] ?? null;
        $mbrId = $_COOKIE['aid'] ?? null;

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_Accept", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Suspend a chat room
     * Changes status from Active (10) to Suspended (20) for both users
     */
    public function suspendChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $_COOKIE['atoken'] ?? null;
        $mbrId = $_COOKIE['aid'] ?? null;

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_Suspend", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Reactivate a suspended chat room
     * Changes status from Suspended (20) to Active (10)
     * Only user who suspended can reactivate
     */
    public function reactivateChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $_COOKIE['atoken'] ?? null;
        $mbrId = $_COOKIE['aid'] ?? null;

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_ReActivate", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

}
