<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\MatchController;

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



