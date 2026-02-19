<?php

declare(strict_types=1);

namespace App\Http\Helpers;

use Illuminate\Support\Facades\Log;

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

    public static function post(string $path, array $data = []): ?string
    {
        return self::request('POST', $path, $data);
    }

    public static function get(string $path, array $data = []): ?string
    {
        return self::request('GET', $path, $data);
    }

    public static function put(string $path, array $data = []): ?string
    {
        return self::request('PUT', $path, $data);
    }

    /**
     * Execute a cURL request to the Imago API
     *
     * Security: SSL verification enabled, 30s timeout, error logging
     */
    private static function request(string $method, string $path, array $data = []): ?string
    {
        $curl = curl_init();
        $base = self::baseUrl();
        $auth = self::authHeader();
        $url = $base . '/' . $path;

        curl_setopt_array($curl, [
            CURLOPT_URL => $url,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_ENCODING => '',
            CURLOPT_MAXREDIRS => 10,
            CURLOPT_TIMEOUT => 30,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_HTTP_VERSION => CURL_HTTP_VERSION_1_1,
            CURLOPT_CUSTOMREQUEST => $method,
            CURLOPT_POSTFIELDS => json_encode($data),
            CURLOPT_HTTPHEADER => [
                'AUTH: ' . $auth,
                'Content-Type: application/json',
            ],
            // SSL verification — prevents man-in-the-middle attacks
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);

        $response = curl_exec($curl);

        if ($response === false) {
            $error = curl_error($curl);
            $errno = curl_errno($curl);
            curl_close($curl);
            Log::error("CurlHelper [{$method} {$path}] failed", [
                'url' => $url,
                'error' => $error,
                'errno' => $errno,
            ]);
            return null;
        }

        $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
        curl_close($curl);

        if ($httpCode >= 400) {
            Log::warning("CurlHelper [{$method} {$path}] HTTP {$httpCode}", [
                'url' => $url,
                'response' => substr((string) $response, 0, 500),
            ]);
        }

        return (string) $response;
    }
}
