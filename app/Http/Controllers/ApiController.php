<?php

namespace App\Http\Controllers;

use App\Http\Helpers\CurlHelper;
use Illuminate\Http\Request;

class ApiController extends Controller
{
    
    public function getTest(){
        return ["test" => true];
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
            setcookie("atoken", $data['MBR_TOKEN'], $expiryTime);
            setcookie("aid", $data['MBR_ID'], $expiryTime);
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

}
