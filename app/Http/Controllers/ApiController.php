<?php

namespace App\Http\Controllers;

use App\Http\Helpers\CurlHelper;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ApiController extends Controller
{
    private const SENSITIVE_KEYS = [
        'Password', 'User_PWD', 'PWD', 'MBR_TOKEN', 'MBR_Token', 'Token',
    ];

    private static function redact(?array $data): array
    {
        if (!is_array($data)) {
            return [];
        }
        $out = [];
        foreach ($data as $k => $v) {
            if (in_array($k, self::SENSITIVE_KEYS, true)) {
                $out[$k] = '[REDACTED]';
            } elseif (is_array($v)) {
                $out[$k] = self::redact($v);
            } else {
                $out[$k] = $v;
            }
        }
        return $out;
    }

    public function getTest(){
        return ["test" => true];
    }

    // ========== REGISTRATION API ENDPOINTS ==========

    /**
     * Validate if email is already in use
     * Must be called before AddMember
     */
    public function validateEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
        ]);

        $raw = CurlHelper::post("Validation_Email", [
            "User_Mail" => $request->email,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('Validation_Email response:', $decoded ?? ['raw' => $raw]);

        // EmailAlreadyExist: 1/true = taken, 0/false = available, -1 = error
        $exists = $decoded['EmailAlreadyExist'] ?? -1;
        
        // Handle both boolean and integer responses
        $emailExists = $exists === true || $exists === 1;
        $emailAvailable = $exists === false || $exists === 0;
        $isError = $exists === -1;

        return response()->json([
            'available' => $emailAvailable,
            'exists' => $emailExists,
            'error' => $isError,
            'raw' => $decoded,
        ]);
    }

    /**
     * Validate if alias is available
     * Must be called before AddMember
     */
    public function validateAlias(Request $request)
    {
        $request->validate([
            'alias' => 'required|string|min:3|max:50',
        ]);

        $raw = CurlHelper::post("Validation_Alias", [
            "User_Alias" => $request->alias,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('Validation_Alias response:', $decoded ?? ['raw' => $raw]);

        // AliasAvailable: 1/true = available, 0/false = taken, -1 = error
        $available = $decoded['AliasAvailable'] ?? -1;
        
        // Handle both boolean and integer responses
        $isAvailable = $available === true || $available === 1;
        $isTaken = $available === false || $available === 0;
        $isError = $available === -1;

        return response()->json([
            'available' => $isAvailable,
            'taken' => $isTaken,
            'error' => $isError,
            'raw' => $decoded,
        ]);
    }

    /**
     * Upload a photo to ImgBB and return the URLs.
     * Frontend sends the image file; we proxy to ImgBB to keep the API key server-side.
     * Returns: { medium_url, delete_url, display_url, thumb_url }
     */
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'image' => 'required|image|max:65536', // 64MB max per ImgBB
            'caption' => 'nullable|string|max:100',
        ]);

        $file = $request->file('image');
        $base64 = base64_encode(file_get_contents($file->getRealPath()));

        $apiKey = config('services.imgbb.api_key');
        $uploadUrl = config('services.imgbb.upload_url');

        $ch = curl_init();
        curl_setopt_array($ch, [
            CURLOPT_URL => $uploadUrl . '?key=' . $apiKey,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => [
                'image' => $base64,
                'name' => $request->input('caption', $file->getClientOriginalName()),
            ],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => 60,
        ]);

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlError = curl_error($ch);

        if ($curlError) {
            Log::error('ImgBB upload cURL error:', ['error' => $curlError]);
            return response()->json(['success' => false, 'message' => 'Upload failed: connection error'], 500);
        }

        $decoded = json_decode($response, true);

        if ($httpCode !== 200 || !($decoded['success'] ?? false)) {
            Log::error('ImgBB upload failed:', ['status' => $httpCode, 'response' => $decoded]);
            return response()->json(['success' => false, 'message' => 'Upload failed'], 500);
        }

        $data = $decoded['data'];

        return response()->json([
            'success' => true,
            'medium_url' => $data['medium']['url'] ?? $data['display_url'] ?? $data['url'],
            'delete_url' => $data['delete_url'] ?? '',
            'display_url' => $data['display_url'] ?? $data['url'],
            'thumb_url' => $data['thumb']['url'] ?? $data['url'],
        ]);
    }

    /**
     * Register a new member via Imago AddMember API
     */
    public function register(Request $request)
    {
        // Backend validation rules
        $validated = $request->validate([
            'alias' => 'required|string|min:3|max:50|regex:/^[a-zA-Z0-9_-]+$/',
            'email' => 'required|email:rfc,dns',
            'password' => [
                'required',
                'string',
                'min:8',
                'regex:/[A-Z]/',      // uppercase
                'regex:/[a-z]/',      // lowercase
                'regex:/[0-9]/',      // number
            ],
            'firstName' => 'required|string|min:2|max:100',
            'name' => 'required|string|min:2|max:100',
            'address' => 'required|string|max:255',
            'city' => 'nullable|string|max:100',
            'province' => 'nullable|string|max:100',
            'postalCode' => 'required|string|max:20',
            'country' => 'nullable|string|max:100',
            'mobile' => 'nullable|string',
            'searchRadius' => 'required|integer|min:25|max:500',
            'mySex' => 'required|string|in:male,female,trans,bi',
            'searchSex' => 'required|array|min:1',
            'birthYear' => 'required|integer|min:1926|max:' . (date('Y') - 18),
            'preferredAgeRanges' => 'required|array|min:1',
            'preferredAgeRanges.*.min' => 'required|integer|min:18',
            'preferredAgeRanges.*.max' => 'required|integer|max:99',
            'languages' => 'required|array|min:1',
            'introText' => 'required|string|min:20|max:300',
            'activities' => 'required|array|min:1',
            'activities.*.id' => 'required',
            'activities.*.label' => 'nullable|string',
            'myWeight' => 'nullable|string',
            'searchWeight' => 'nullable|array',
            'myHeight' => 'nullable|string',
            'searchHeight' => 'nullable|array',
            'mySmoking' => 'nullable|string',
            'smokingDealBreaker' => 'nullable|boolean',
            'searchSmoking' => 'nullable|array',
            'myDrinking' => 'nullable|string',
            'drinkingDealBreaker' => 'nullable|boolean',
            'searchDrinking' => 'nullable|array',
            'myWorkType' => 'nullable|string',
            'myWorkShift' => 'nullable|string',
            'searchWorkType' => 'nullable|array',
            'familyOptions' => 'nullable|array',
            'searchWorkShift' => 'nullable|array',
            'photos' => 'nullable|array',
            'photos.*.caption' => 'nullable|string',
            'photos.*.medium_url' => 'nullable|string|url',
            'photos.*.delete_url' => 'nullable|string',
        ], [
            'alias.regex' => 'Alias can only contain letters, numbers, underscore and dash',
            'password.regex' => 'Password must contain uppercase, lowercase and a number',
            'birthYear.max' => 'You must be at least 18 years old',
        ]);

        // Map sex values: male=100, female=200, trans=300, bi=400
        $sexMap = ['male' => 100, 'female' => 200, 'trans' => 300, 'bi' => 400];
        $mySexCode = $sexMap[$validated['mySex']] ?? 100;
        
        // Map searchSex array to combined code
        $searchSexCode = 0;
        foreach ($validated['searchSex'] as $sex) {
            $searchSexCode += $sexMap[$sex] ?? 0;
        }

        // Format DOB as YYYYMMDD (assuming birthYear, default to Jan 1)
        $dob = $validated['birthYear'] . '0101';

        // Build age selection string from array of ranges
        // Frontend sends array of {min, max} objects (e.g. [{min: 45, max: 54}, {min: 55, max: 64}])
        // Convert to 1-based indices: 1=25-34, 2=35-44, 3=45-54, 4=55-64, 5=65+
        $ageRanges = $validated['preferredAgeRanges'] ?? [];
        $ageSelection = [];
        $rangeMap = [
            ['min' => 25, 'max' => 34, 'index' => '1'],
            ['min' => 35, 'max' => 44, 'index' => '2'],
            ['min' => 45, 'max' => 54, 'index' => '3'],
            ['min' => 55, 'max' => 64, 'index' => '4'],
            ['min' => 65, 'max' => 99, 'index' => '5'],
        ];
        foreach ($ageRanges as $selectedRange) {
            foreach ($rangeMap as $range) {
                if ($selectedRange['min'] == $range['min'] && $selectedRange['max'] == $range['max']) {
                    $ageSelection[] = $range['index'];
                    break;
                }
            }
        }
        // Fallback to first range if none selected
        if (empty($ageSelection)) {
            $ageSelection[] = '1';
        }

        // Derive overall MinAGE/MaxAGE from the selected ranges
        $ageMin = !empty($ageRanges) ? min(array_column($ageRanges, 'min')) : 25;
        $ageMax = !empty($ageRanges) ? max(array_column($ageRanges, 'max')) : 99;

        // Build languages string (semicolon separated)
        $languagesStr = implode(' ; ', $validated['languages']);

        // Frontend sends 1-based index (position in API option array) for all preference fields.
        // This avoids fragile string matching against API labels that vary by language.
        // e.g. Weight options: 1=Slim, 2=Proportional, 3=Athletic, 4=Slight excess weight
        // e.g. Height options: 1=Small, 2=Average, 3=Tall
        // e.g. Smoking options: 1=Daily, 2=Occasional, 3=Non-smoker
        // e.g. Drinking options: 1=Regularly, 2=Occasions, 3=Never
        // e.g. Work options: 1=Employee, 2=Entrepreneur, 3=Self-employed, 4=Military, 5=Retired

        // Build activities array
        $activitiesArray = [];
        foreach ($validated['activities'] as $index => $act) {
            $activitiesArray[] = [
                'Activity_ID' => (string)($act['id'] ?? $act),
                'Activity_FR' => $act['label'] ?? '',
            ];
        }
        if (count($activitiesArray) > 0) {
            $activitiesArray[0]['Activity_Count'] = count($activitiesArray);
        }

        // Build the AddMember payload
        $payload = [
            "MBR_ID" => 0, // Must be 0 for new member
            "Member_Name" => $validated['name'],
            "Member_FirstName" => $validated['firstName'],
            "Member_Address1" => $validated['address'] ?? '',
            "Member_Address2" => '',
            "Member_City" => $validated['city'] ?? '',
            "Member_State" => $validated['province'] ?? '',
            "Member_Country" => strtoupper($validated['country'] ?? 'CANADA'),
            "Member_PostalCode" => $validated['postalCode'] ?? '',
            "Member_Phone" => preg_replace('/[^0-9]/', '', $validated['mobile'] ?? ''),
            "Member_DOB" => $dob,
            "Avatar_Link" => '', // Could add avatar URL later
            "Member_UNC" => 2, // English = 2
            "Member_Status" => 1, // Active
            "Member_Alias" => $validated['alias'],
            "EmailAddress" => $validated['email'],
            "Password" => $validated['password'],
            "Member_Intro" => $validated['introText'],
            "Pref_Details" => [
                "Alias" => $validated['alias'],
                "GEO" => [
                    "SearchRange" => $validated['searchRadius'],
                ],
                "SEX" => [
                    "MySex" => $mySexCode,
                    "SearchSex" => $searchSexCode,
                ],
                "AGE" => [
                    "MinAGE" => $ageMin,
                    "MaxAGE" => $ageMax,
                    "Selection" => implode(';', $ageSelection),
                ],
                "Languages" => [
                    "Selected" => $languagesStr,
                ],
                "Weight" => [
                    "MyWeight" => (int)($validated['myWeight'] ?? 2),
                    "SearchWeight" => implode(';', $validated['searchWeight'] ?? []),
                ],
                "Height" => [
                    "MyHeight" => (int)($validated['myHeight'] ?? 2),
                    "SearchHeight" => implode(';', $validated['searchHeight'] ?? []),
                ],
                "Family" => [
                    // Family options: 1=I want kids, 2=They want kids, 3=I have kids, 4=They have kids
                    "I_WantKid" => in_array('1', $validated['familyOptions'] ?? []),
                    "They_WantKid" => in_array('2', $validated['familyOptions'] ?? []),
                    "I_HaveKid" => in_array('3', $validated['familyOptions'] ?? []),
                    "They_HaveKid" => in_array('4', $validated['familyOptions'] ?? []),
                ],
                "Smoking" => [
                    "MySmoking" => (int)($validated['mySmoking'] ?? 3),
                    "DealBreaker" => (bool)($validated['smokingDealBreaker'] ?? false),
                    "SearchSmoking" => implode(';', $validated['searchSmoking'] ?? []),
                ],
                "Drinking" => [
                    "MyDrinking" => (int)($validated['myDrinking'] ?? 3),
                    "DealBreaker" => (bool)($validated['drinkingDealBreaker'] ?? false),
                    "SearchDrinking" => implode(';', $validated['searchDrinking'] ?? []),
                ],
                "Work" => [
                    "MyWork" => (int)($validated['myWorkType'] ?? 1),
                    // WorkShift: array of 4 booleans [day, evening, night, rotation]
                    // myWorkShift is a single value "1"-"4" indicating which shift
                    "WorkShift" => array_map(fn($i) => (string)$i === ($validated['myWorkShift'] ?: '1'), range(1, 4)),
                    "SearchWork" => implode(';', $validated['searchWorkType'] ?? []),
                    "SearchWorkShift" => array_map(fn($i) => in_array((string)$i, $validated['searchWorkShift'] ?? []), range(1, 4)),
                ],
                "Activity" => $activitiesArray,
                "Photo" => collect($validated['photos'] ?? [])->filter(fn($p) => !empty($p['medium_url']))->map(fn($p) => [
                    "IDMedia" => 0,
                    "Caption" => $p['caption'] ?? '',
                    "MediaLink" => $p['medium_url'],
                    "DeleteLink" => $p['delete_url'] ?? '',
                    "StatusCode" => 0,
                ])->values()->toArray(),
            ],
        ];

        Log::info('AddMember payload:', self::redact($payload));

        // Call Imago AddMember API
        $raw = CurlHelper::post("AddMember", $payload);
        $decoded = json_decode($raw, true);

        Log::info('AddMember response:', self::redact($decoded) ?: ['raw' => $raw]);

        // Check response
        $mbrId = $decoded['MBR_ID'] ?? -1;
        $mbrToken = $decoded['MBR_TOKEN'] ?? null;

        if ($mbrId > 0 && $mbrToken) {
            // Success! Set auth cookies to auto-login the user
            $cookieOptions = $this->secureCookieOptions();
            setcookie("atoken", $mbrToken, $cookieOptions);
            setcookie("aid", (string)$mbrId, $cookieOptions);
            setcookie("aalias", $validated['alias'], $cookieOptions);
            // New user must complete questionnaire → status 1
            setcookie("astatus", "1", $cookieOptions);

            return response()->json([
                'success' => true,
                'message' => 'Registration successful! Welcome to Go-Imago.',
                'MBR_ID' => $mbrId,
                'MBR_TOKEN' => $mbrToken,
                'alias' => $validated['alias'],
            ], 201);
        }

        // Registration failed
        return response()->json([
            'success' => false,
            'message' => 'Registration failed. Please check your information and try again.',
            'error' => $decoded,
        ], 400);
    }

    public function postLogin(Request $request){

        $email = $request->get("email");
        $password = $request->get("password");

        $data = json_decode(CurlHelper::post("Validation_Login", [
            "User_Mail" => $email,
            "User_PWD" => $password,
        ]),1);

        \Illuminate\Support\Facades\Log::info('Imago API Login Response:', self::redact($data));

        // Check for valid login: MBR_Status can be 0, 1, 2 (valid) or missing/-1 (invalid)
        // Status 9 (suspended) should still allow login to see account page
        $validStatuses = [0, 1, 2, 9];
        $mbrStatus = $data['MBR_Status'] ?? -1;

        if(!empty($data) && in_array($mbrStatus, $validStatuses) && !empty($data['MBR_TOKEN'])){
            $cookieOptions = $this->secureCookieOptions();
            setcookie("atoken", $data['MBR_TOKEN'], $cookieOptions);
            setcookie("aid", (string)$data['MBR_ID'], $cookieOptions);
            // Store MBR_Status for middleware routing based on user state
            setcookie("astatus", (string)$mbrStatus, $cookieOptions);
            // Store a best-effort alias for Chat_Request (Imago expects MBR_ALias).
            $alias = null;
            if (!empty($data['MBR_ALias'])) {
                $alias = $data['MBR_ALias'];
            } elseif (!empty($email) && is_string($email) && str_contains($email, '@')) {
                $alias = explode('@', $email)[0];
            }
            if (!empty($alias)) {
                setcookie("aalias", (string)$alias, $cookieOptions);
            }

            // Store Preferences from login response (DisplayMode: 1=light, 2=dark)
            if (!empty($data['Preferences'])) {
                setcookie("aprefs", json_encode($data['Preferences']), $cookieOptions);
                $displayMode = $data['Preferences']['DisplayMode'] ?? 1;
                setcookie("adisplaymode", (string)$displayMode, $cookieOptions);
            }
        }

        return $data;
    }

    public function getMatches(Request $request){

        $onlyFavorites = $request->get("onlyFavorites",0);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        return CurlHelper::post("MemberMatches", [
            "MBR_ID" => $mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 5,
            "OnlyFavorite" => $onlyFavorites
        ]);
    }

    /**
     * Toggle favorite status for a match
     * InFavorite: 1 = add to favorites, 0 = remove from favorites
     * Returns: { "Status": 1 } on success
     */
    public function toggleFavorite(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $request->validate([
            'Match_ID' => 'required|integer',
            'InFavorite' => 'required|integer|in:0,1',
        ]);

        $raw = CurlHelper::put("UpdateFavorite", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "Match_ID" => (int)$request->Match_ID,
            "InFavorite" => (int)$request->InFavorite,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('Favorite toggle response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    public function getMatchProfile(Request $request){

        $matchId = $request->get("matchId", 0);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        return CurlHelper::post("Match_Profile", [
            "MBR_ID" => $mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 5,
            "Match_ID" => $matchId
        ]);
    }

    /**
     * MemberNotifications - List active notifications for user
     * Imago: POST https://imago.pcscloud.net/MemberNotifications
     * Returns: ProfileViews, SevenDayViews, CardCount, Notification[] (with Raw_Text + Details JSON)
     */
    public function getNotifications(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::post("MemberNotifications", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "UNC" => 2,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('MemberNotifications response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Get member's photo album
     * Returns array of images with IDMedia, Caption, MediaLink, StatusCode
     * StatusCode: 0=Unvetted, 1=Validated, 9=Rejected
     */
    public function getMemberMedia(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::post("MemberMedia", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('MemberMedia response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    // Reference data endpoints used by registration/questions flows
    public function getActivities(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Activities");
    }

    public function getLanguage(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Langue");
    }

    public function getRegistration(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Registration_EN");
    }

    public function getSex(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Sex");
    }

    public function getQuestions(Request $request)
    {
        return CurlHelper::get("IMAGOBase/JS_Question_EN");
    }

    // ========== MEMBER QUESTIONNAIRE API ==========

    /**
     * Get member's questionnaire answers
     * Returns array of answers indexed by Question ID, plus polarity data
     */
    public function getMemberQuestionnaire(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::post("MemberQuestionnaire", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('MemberQuestionnaire response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Update member's questionnaire answers
     * Payload: { AnswerCount: int, Question: int[] }
     * Returns: { MBR_ID, Confirmation, CurrentStatus }
     */
    public function updateMemberQuestionnaire(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $request->validate([
            'AnswerCount' => 'required|integer|min:0',
            'Question' => 'required|array',
            'Question.*' => 'integer|min:0|max:3',
        ]);

        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "AnswerCount" => $request->AnswerCount,
            "Question" => $request->Question,
        ];

        Log::info('UpdateAnswers payload:', self::redact($payload));

        $raw = CurlHelper::put("UpdateAnswers", $payload);
        $decoded = json_decode($raw, true);

        Log::info('UpdateAnswers response:', $decoded ?? ['raw' => $raw]);

        // If questionnaire is complete, update the status cookie
        if (!empty($decoded['CurrentStatus'])) {
            setcookie("astatus", (string)$decoded['CurrentStatus'], $this->secureCookieOptions());
        }

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    // ========== IMAGO CHAT API INTEGRATION ==========

    /**
     * List all member chatrooms from Imago API
     * Returns rooms with status (ForApproval=1, Waiting=2, Active=10, Suspended=20)
     */
    public function getChatList(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::post("ChatList", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Request a chat with a match (from match profile page)
     * Creates rooms for both MBR and Guest
     */
    public function requestChat(Request $request)
    {
        $request->validate([
            'talkto_mbr' => 'required|integer',
            'talkto_alias' => 'required|string',
            'invitation_text' => 'nullable|string',
        ]);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Get current user's alias from session/cookie if available, fallback to ID
        $mbrAlias = $request->cookie('aalias') ?? "User_{$mbrId}";

        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "MBR_ALias" => (string)$mbrAlias,
            "Talkto_MBR" => (int)$request->talkto_mbr,
            "Talkto_Alias" => (string)$request->talkto_alias,
            "InvitationText" => $request->invitation_text ?? "Hi, let's chat!",
        ];

        Log::info('Sending Chat_Request to Imago:', self::redact($payload));

        $raw = CurlHelper::post("Chat_Request", $payload);
        $decoded = json_decode($raw, true);

        if (json_last_error() !== JSON_ERROR_NONE) {
            Log::error('Chat_Request response decode error: ' . json_last_error_msg());
            Log::error('Raw response: ' . $raw);
        } else {
             Log::info('Chat_Request response:', $decoded);
        }

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Accept a chat invitation
     * Changes room status from ForApproval (1) to Active (10)
     */
    public function acceptChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_Accept", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Suspend a chat room
     * Changes status from Active (10) to Suspended (20) for both users
     */
    public function suspendChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_Suspend", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Reactivate a suspended chat room
     * Changes status from Suspended (20) to Active (10)
     * Only user who suspended can reactivate
     */
    public function reactivateChat(Request $request)
    {
        $request->validate([
            'room_name' => 'required|string',
        ]);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::put("Chat_ReActivate", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "RoomName" => $request->room_name,
        ]);
        $decoded = json_decode($raw, true);
        return response()->json($decoded ?? ['raw' => $raw]);
    }

    // ========== ACCOUNT & PROFILE API ==========

    /**
     * Validation_TwoWay - 2FA code request/verify
     * Imago: POST https://imago.pcscloud.net/Validation_TwoWay
     *
     * Use cases: password reset, email change, account verification
     * - Validation_Code = 0: request new code (sent to user's email)
     * - Validation_Code > 0: verify code
     * - MBR_ID takes precedence over User_Mail for logged-in users
     */
    public function validateTwoWay(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        $payload = [
            "MBR_ID" => $mbrId ? (int)$mbrId : 0,
            "MBR_TOKEN" => $token ?? '',
            "UNC" => 2,
            "User_Mail" => $request->input('User_Mail', ''),
            "Validation_Code" => (int)$request->input('Validation_Code', 0),
        ];

        Log::info('Validation_TwoWay payload:', self::redact($payload));

        $raw = CurlHelper::post("Validation_TwoWay", $payload);
        $decoded = json_decode($raw, true);

        Log::info('Validation_TwoWay response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * UpdatePassword - Change user password
     * Imago: PUT https://imago.pcscloud.net/UpdatePassword
     *
     * PREREQUISITE: Must complete Validation_TwoWay first!
     * Password: Max 15 chars, letters + caps + special, no spaces
     */
    public function updatePassword(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $request->validate([
            'NewPWD' => 'required|string|min:8|max:15',
        ]);

        $raw = CurlHelper::put("UpdatePassword", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "NewPWD" => $request->NewPWD,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('UpdatePassword response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * MemberUpdate - Update member profile info and preferences
     * Imago: PUT https://imago.pcscloud.net/MemberUpdate
     *
     * Same structure as AddMember but requires MBR_ID and MBR_TOKEN.
     * Returns { MBR_ID: int } on success, -1 on failure.
     */
    public function updateMember(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Build payload - start with auth, then merge all provided fields
        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ];

        // Allow any profile fields from the request
        $allowedFields = [
            'Member_Name', 'Member_FirstName',
            'Member_Address1', 'Member_Address2',
            'Member_City', 'Member_State', 'Member_Country', 'Member_PostalCode',
            'Member_Phone', 'Member_DOB',
            'Avatar_Link', 'Member_UNC', 'Member_Status',
            'Member_Alias', 'EmailAddress', 'Member_Intro',
            'Pref_Details',
        ];

        foreach ($allowedFields as $field) {
            if ($request->has($field)) {
                $payload[$field] = $request->input($field);
            }
        }

        Log::info('MemberUpdate payload:', $payload);

        $raw = CurlHelper::put("MemberUpdate", $payload);
        $decoded = json_decode($raw, true);

        Log::info('MemberUpdate response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * UpdateIntro - Update member intro and bio text ONLY
     * Imago: PUT https://imago.pcscloud.net/UpdateIntro
     *
     * CRITICAL: Use this for text-only updates instead of MemberUpdate!
     * MemberUpdate requires full payload - partial updates cause GPS trigger bug.
     *
     * Fields:
     * - Member_Intro: Short text in match list (max 300 chars)
     * - Member_Bio: Long text in profile (max 1500 chars)
     *
     * To update only one field, send empty string for the other.
     * Returns { Status: 1 } on success.
     */
    public function updateIntro(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $request->validate([
            'Member_Bio' => 'nullable|string|max:1500',
            'Member_Intro' => 'nullable|string|max:300',
        ]);

        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "Member_Bio" => $request->input('Member_Bio', ''),
            "Member_Intro" => $request->input('Member_Intro', ''),
        ];

        Log::info('UpdateIntro payload:', self::redact($payload));

        $raw = CurlHelper::put("UpdateIntro", $payload);
        $decoded = json_decode($raw, true);

        Log::info('UpdateIntro response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    // ========== ACCOUNT & PREFERENCES API ==========

    /**
     * Verify user password before allowing access to Account section
     * Returns: { AllowAccess: true/false }
     */
    public function accountUnlock(Request $request)
    {
        $request->validate([
            'password' => 'required|string',
        ]);

        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::get("AccountUnlock", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
            "User_PWD" => $request->password,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('AccountUnlock response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Update user preferences (DisplayMode, etc.)
     * DisplayMode: 1 = Light, 2 = Dark
     */
    public function updatePreferences(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Build payload with MBR_ID, MBR_TOKEN and all preferences
        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ];

        // Add DisplayMode if provided (1=Light, 2=Dark)
        if ($request->has('DisplayMode')) {
            $payload['DisplayMode'] = (int)$request->DisplayMode;
        }

        // Add any other preferences from the request
        $allowedPrefs = ['AutoPlay', 'ShowOnlineStatus', 'AllowFriendRequests', 'AllowMessages', 'Language', 'Timezone'];
        foreach ($allowedPrefs as $pref) {
            if ($request->has($pref)) {
                $payload[$pref] = $request->$pref;
            }
        }

        Log::info('UpdatePreferences payload:', self::redact($payload));

        // Read existing preferences from cookie, merge with updates
        $existing = json_decode($request->cookie('aprefs') ?? '{}', true) ?: [];
        $prefsObject = [
            "App" => [
                "DisplayMode" => $payload['DisplayMode'] ?? ($existing['App']['DisplayMode'] ?? 1),
                "AutoMedia" => $existing['App']['AutoMedia'] ?? 0,
            ],
            "Privacy" => [
                "ShowOnline" => $existing['Privacy']['ShowOnline'] ?? 1,
            ],
            "Language" => [
                "UNC" => $existing['Language']['UNC'] ?? 2,
            ],
            "TimeZone" => [
                "inUTC" => $existing['TimeZone']['inUTC'] ?? 1,
            ],
        ];

        $raw = CurlHelper::get("UpdatePreferences", [
            "MBR_ID" => $payload['MBR_ID'],
            "MBR_TOKEN" => $payload['MBR_TOKEN'],
            "Preferences" => json_encode($prefsObject),
        ]);
        $decoded = json_decode($raw, true);

        Log::info('UpdatePreferences response:', $decoded ?? ['raw' => $raw]);

        // Update the display mode cookie if it was changed
        if ($request->has('DisplayMode')) {
            $displayMode = (int)$request->DisplayMode;
            setcookie("adisplaymode", (string)$displayMode, $this->secureCookieOptions());
            // Also set appearance cookie so HandleAppearance middleware reads it correctly
            $appearance = $displayMode === 2 ? 'dark' : 'light';
            setcookie("appearance", $appearance, $this->secureCookieOptions());
        }

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * Get current user preferences
     * Returns preferences including DisplayMode (1=Light, 2=Dark)
     */
    public function getPreferences(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Try to get from cookie first (set during login)
        $prefsFromCookie = $request->cookie('aprefs');
        if ($prefsFromCookie) {
            $decoded = json_decode($prefsFromCookie, true);
            if ($decoded) {
                return response()->json($decoded);
            }
        }

        // Fallback: return default preferences
        return response()->json([
            'DisplayMode' => 1, // Default to light mode
        ]);
    }

    // ========== NOTIFICATION OPTIONS API ==========

    /**
     * NoticeOptions - Get notification delivery preferences for the member
     * Imago: GET https://imago.pcscloud.net/NoticeOptions
     *
     * Returns the member's current notification settings, indicating which
     * event types trigger which delivery channels (email, push, SMS, etc.).
     */
    public function getNoticeOptions(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $raw = CurlHelper::get("NoticeOptions", [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ]);

        $decoded = json_decode($raw, true);
        Log::info('NoticeOptions response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    /**
     * UpdateNotices - Update notification delivery preferences for the member
     * Imago: PUT https://imago.pcscloud.net/UpdateNotices
     *
     * Accepts any notice preference fields from the request body alongside
     * the member's auth credentials.
     * Returns: { Status: true/false }
     */
    public function updateNoticeOptions(Request $request)
    {
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (!$token || !$mbrId) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        // Build payload: start with auth, then merge all notice fields from request body
        $payload = [
            "MBR_ID" => (int)$mbrId,
            "MBR_TOKEN" => $token,
        ];

        // Merge any notice preference fields sent by the frontend
        $noticeFields = $request->except(['_token', '_method']);
        foreach ($noticeFields as $key => $value) {
            $payload[$key] = $value;
        }

        Log::info('UpdateNotices payload:', self::redact($payload));

        $raw = CurlHelper::put("UpdateNotices", $payload);
        $decoded = json_decode($raw, true);

        Log::info('UpdateNotices response:', $decoded ?? ['raw' => $raw]);

        return response()->json($decoded ?? ['raw' => $raw]);
    }

    // ========== HELPERS ==========

    /**
     * Secure cookie options with Secure + SameSite flags.
     *
     * httponly is FALSE because the React frontend reads these cookies
     * via document.cookie (matches.tsx, chat-room.tsx, questions.tsx, etc.)
     * to send MBR_ID/MBR_TOKEN in API request bodies.
     *
     * TODO: Refactor frontend to get auth data from Inertia props instead
     * of document.cookie, then enable httponly: true for full XSS protection.
     *
     * Current protection: Secure (HTTPS-only in prod) + SameSite=Lax (CSRF)
     */
    private function secureCookieOptions(): array
    {
        return [
            'expires'  => time() + (60 * 60 * 24 * 30),
            'path'     => '/',
            'secure'   => app()->environment('production'),
            'httponly'  => false,
            'samesite' => 'Lax',
        ];
    }

}
