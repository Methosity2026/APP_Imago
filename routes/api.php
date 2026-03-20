<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MatchController;
use App\Http\Controllers\ChatApiController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// For now, we keep this route open; later we can protect with auth:sanctum
Route::post('/matches', [MatchController::class, 'index']);

// Chat API endpoints
Route::prefix('chat')->group(function () {
    Route::post('/rooms', [ChatApiController::class, 'createRoom']);
    Route::get('/rooms', [ChatApiController::class, 'listRooms']);
    Route::get('/messages', [ChatApiController::class, 'listMessages']);
    Route::post('/messages', [ChatApiController::class, 'sendMessage']);
    Route::post('/reset-counter', [ChatApiController::class, 'resetChatCounter']);
    Route::post('/rooms/{room}/suspend', [ChatApiController::class, 'suspendRoom']);
    Route::post('/rooms/{room}/unsuspend', [ChatApiController::class, 'unsuspendRoom']);
    Route::delete('/rooms/{room}', [ChatApiController::class, 'deleteRoom']);
});

// Auth validation endpoint for Socket.IO server
// Validates that atoken + aid are present and returns username.
// NOTE: Does not cryptographically verify the token against Imago.
// Matches current auth posture (GoImageAuth also only checks presence).
Route::get('/me', function (Request $request) {
    $token = $request->header('X-Token');
    $mbrId = $request->header('X-MbrId');
    if (empty($token) || empty($mbrId)) {
        return response()->json(['error' => 'Unauthorized'], 401);
    }
    $alias = $request->header('X-Alias', "User_{$mbrId}");
    return response()->json([
        'username' => $alias ?: "User_{$mbrId}",
        'mbrId' => $mbrId,
    ]);
});
