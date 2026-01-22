<?php

use App\Http\Controllers\ApiController;
use App\Http\Controllers\Api\MatchController;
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
    Route::get('/chat/{roomHash}', [FrontendController::class, "getChatRoom"])->name('chat.room');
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
    
    // Registration endpoints (Imago AddMember flow)
    Route::post('/register', [ApiController::class, "register"]);
    Route::post('/validate-email', [ApiController::class, "validateEmail"]);
    Route::post('/validate-alias', [ApiController::class, "validateAlias"]);
    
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

    // Member Questionnaire API (requires auth cookies)
    Route::post('/questionnaire', [ApiController::class, "getMemberQuestionnaire"]);
    Route::put('/questionnaire', [ApiController::class, "updateMemberQuestionnaire"]);

    // Imago Chat API integration (requires auth cookies)
    Route::post('/chat-list', [ApiController::class, "getChatList"]);
    Route::post('/chat-request', [ApiController::class, "requestChat"]);
    Route::put('/chat-accept', [ApiController::class, "acceptChat"]);
    Route::put('/chat-suspend', [ApiController::class, "suspendChat"]);
    Route::put('/chat-reactivate', [ApiController::class, "reactivateChat"]);
});

require __DIR__.'/settings.php';
// require __DIR__.'/auth.php';