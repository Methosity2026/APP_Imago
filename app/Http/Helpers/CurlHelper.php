<?php

namespace App\Http\Helpers;

use Illuminate\Http\Request;

class CurlHelper
{
    public static function post($path, $data = []){
        $curl = curl_init();
        $base = env('IMAGO_API_BASE', 'https://imago.pcscloud.net');

        curl_setopt_array($curl, array(
            CURLOPT_URL => $base.'/'.$path,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'POST',
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => array(
                'AUTH: ' . env('IMAGO_AUTH_HEADER'),
                'Content-Type: application/json'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        return $response;
    }

    public static function get($path, $data = []){
        $curl = curl_init();
        $base = env('IMAGO_API_BASE', 'https://imago.pcscloud.net');

        curl_setopt_array($curl, array(
            CURLOPT_URL => $base . '/' . $path,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'GET',
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => array(
                'AUTH: ' . env('IMAGO_AUTH_HEADER'),
                'Content-Type: application/json'
            ),
        ));

        $response = curl_exec($curl);

        curl_close($curl);
        return $response;
    }


}

?>