<?php

use App\Http\Controllers\ApiController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use App\Http\Controllers\FrontendController;

Route::get('/', [FrontendController::class, "login"])->name('home');
Route::get('/register', [FrontendController::class, "register"])->name('register');

Route::middleware(['imagoauth'])->group(function () {
    Route::get('/matches', [FrontendController::class, "listMatches"])->name('matches.list');
    Route::get('/matches/{matchId}', [FrontendController::class, "viewMatch"])->name('matches.view');
    Route::get('/account', [FrontendController::class, "getAccount"])->name('account');
    Route::get('/chatrooms', [FrontendController::class, "getChatrooms"])->name('chatrooms');
    Route::get('/notifications', [FrontendController::class, "getNotifications"])->name('notifications');
    Route::get('/questionnaire', [FrontendController::class, "getQuestionnaire"])->name('questionnaire.list');
    Route::get('/questionnaire/{category}', [FrontendController::class, "getQuestions"])->name('questionnaire.questions');
});

Route::get('/logout', [FrontendController::class, "logout"])->name('logout');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::prefix("/api")->group(function () {
    Route::post('/login', [ApiController::class, "postLogin"]);
    Route::get('/match-profile', [ApiController::class, "getMatchProfile"]);
    Route::get('/matches', [ApiController::class, "getMatches"]);
    Route::get('/notifications', [ApiController::class, "getNotifications"]);
});

require __DIR__.'/settings.php';
// require __DIR__.'/auth.php';
