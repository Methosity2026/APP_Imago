<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class FrontendController extends Controller
{
    
    public function logout(){
        setcookie("atoken", "", 1, "/");
        setcookie("aid", "", 1, "/");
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
    
    public function getAccount(){
        return Inertia::render('account');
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
