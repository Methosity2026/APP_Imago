<?php

use App\Http\Controllers\ApiController;
<<<<<<< HEAD
use App\Http\Controllers\ChatApiController;
=======
use App\Http\Controllers\Api\MatchController;
>>>>>>> fbdebc3 (UI sandbox: align matched card and data types to Laravel MatchResource; remove non-existent fields; sample data mirrors backend shape; prep theme toggle.)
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
    // Registration endpoints from upstream (read-only proxy + payload echo)
    Route::post('/register', [ApiController::class, "register"]);
    Route::get('/match-profile', [ApiController::class, "getMatchProfile"]);
    // Use POST for matches to comply with upstream requirement and our proxy
    Route::post('/matches', [MatchController::class, 'index']);
    Route::get('/notifications', [ApiController::class, "getNotifications"]);
    // Reference data endpoints used by registration/questions flows
    Route::get('/activities', [ApiController::class, "getActivities"]);
    Route::get('/language', [ApiController::class, "getLanguage"]);
    Route::get('/registration', [ApiController::class, "getRegistration"]);
    Route::get('/sex', [ApiController::class, "getSex"]);
    Route::get('/questions', [ApiController::class, "getQuestions"]);
    // Chat backend endpoints (protected via auth.api)
    Route::post('/message', [ChatApiController::class, 'sendMessage']);

    Route::middleware(['auth.api'])->group(function () {
        Route::post('/rooms', [ChatApiController::class, 'createRoom']);
        Route::get('/rooms', [ChatApiController::class, 'listRooms']);
        Route::post('/rooms/{room}/suspend', [ChatApiController::class, 'suspendRoom']);
        Route::post('/rooms/{room}/unsuspend', [ChatApiController::class, 'unsuspendRoom']);
        Route::post('/rooms/{room}/delete', [ChatApiController::class, 'deleteRoom']);
        Route::post('/rooms/reset-chat-counter', [ChatApiController::class, 'resetChatCounter']);
    });
});

require __DIR__.'/settings.php';
// require __DIR__.'/auth.php';
