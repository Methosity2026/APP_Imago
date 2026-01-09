<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'token' => env('POSTMARK_TOKEN'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'resend' => [
        'key' => env('RESEND_KEY'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Imago external API configuration
    'imago' => [
        // Keep these names aligned with CurlHelper + .env
        // Support both env naming conventions used across the app
        'base_url' => env('IMAGO_API_BASE', env('IMAGO_BASE_URL', 'https://imago.pcscloud.net')),
        // `api_key` is used by MatchController (AUTH header value)
        'api_key' => env('IMAGO_API_KEY', env('IMAGO_AUTH_HEADER')),
        // `auth_header` is used by CurlHelper (AUTH header value)
        'auth_header' => env('IMAGO_AUTH_HEADER', env('IMAGO_API_KEY')),
    ],

    // PieSocket WebSocket configuration for real-time chat
    'piesocket' => [
        'key' => env('PIEHOST_KEY'),
        'secret' => env('PIEHOST_SECRET'),
        'cluster' => env('PIESOCKET_CLUSTER', 's14454.nyc1'),
    ],

];
