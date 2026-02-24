<?php

namespace App\Http\Controllers;

use App\Http\Helpers\CurlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class FrontendController extends Controller
{
    
    public function logout(){
        setcookie("atoken", "", 1, "/");
        setcookie("aid", "", 1, "/");
        setcookie("astatus", "", 1, "/");
        setcookie("aalias", "", 1, "/");
        setcookie("aprefs", "", 1, "/");
        setcookie("adisplaymode", "", 1, "/");
        setcookie("appearance", "", 1, "/");
        return redirect("/");
    }

    public function login(){
        return Inertia::render('login');
    }

    public function register(){
        return Inertia::render('registration');
    }

    public function listMatches(){
        return Inertia::render('matches');
    }
    
    public function viewMatch($matchId){

        return Inertia::render('match-profile', [
            "matchId" => $matchId
        ]);
    }
    
    public function getAccount(Request $request){
        // Pre-fetch member photos so they're available immediately (no loading spinner)
        $initialPhotos = [];
        
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if ($token && $mbrId) {
            try {
                $raw = CurlHelper::post("MemberMedia", [
                    "MBR_ID" => (int)$mbrId,
                    "MBR_TOKEN" => $token,
                ]);
                $decoded = json_decode($raw, true);
                $initialPhotos = $decoded['Image'] ?? [];
            } catch (\Exception $e) {
                Log::warning('Failed to pre-fetch member photos: ' . $e->getMessage());
            }
        }

        return Inertia::render('account', [
            'initialPhotos' => $initialPhotos,
        ]);
    }

    public function getChatrooms(){
        return Inertia::render('chatrooms');
    }

    public function getChatRoom($roomHash){
        return Inertia::render('chat-room', [
            'roomHash' => $roomHash
        ]);
    }

    public function getNotifications(){
        return Inertia::render('notifications');
    }

    public function getQuestionnaire(){
        return Inertia::render("questionnaire");
    }

    public function getQuestions($category){
        $data = [];
        $data['category'] = $category;

        return Inertia::render("questions")->with($data);
    }

}
