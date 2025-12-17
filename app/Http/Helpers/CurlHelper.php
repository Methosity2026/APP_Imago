<?php

declare(strict_types=1);

namespace App\Http\Helpers;

class CurlHelper
{
    private static function baseUrl(): string
    {
        return (string) (config('services.imago.base_url') ?: 'https://imago.pcscloud.net');
    }

    private static function authHeader(): string
    {
        return (string) (config('services.imago.auth_header') ?: '');
    }

    public static function post(string $path, array $data = []): string
    {
        $curl = curl_init();
        $base = self::baseUrl();
        $auth = self::authHeader();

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
                'AUTH: ' . $auth,
                'Content-Type: application/json'
            ),
        ));

        $response = (string) curl_exec($curl);

        return $response;
    }

    public static function get(string $path, array $data = []): string
    {
        $curl = curl_init();
        $base = self::baseUrl();
        $auth = self::authHeader();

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
                'AUTH: ' . $auth,
                'Content-Type: application/json'
            ),
        ));

        $response = (string) curl_exec($curl);

        return $response;
    }

    public static function put(string $path, array $data = []): string
    {
        $curl = curl_init();
        $base = self::baseUrl();
        $auth = self::authHeader();

        curl_setopt_array($curl, array(
            CURLOPT_URL => $base.'/'.$path,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 0,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => 'PUT',
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => array(
                'AUTH: ' . $auth,
                'Content-Type: application/json'
            ),
        ));

        $response = (string) curl_exec($curl);

        return $response;
    }


}
?>