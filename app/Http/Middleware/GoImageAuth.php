<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class GoImageAuth
{
    /**
     * Handle an incoming request.
     *
     * MBR_Status routing:
     * - 0: Registration in progress → only /register allowed
     * - 1: Questionnaire incomplete → only /questionnaire allowed
     * - 2: Active member → full access
     * - 9: Suspended → only /account allowed
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check if user is authenticated via Laravel's cookie API
        $token = $request->cookie('atoken');
        $mbrId = $request->cookie('aid');

        if (empty($token) || empty($mbrId)) {
            return redirect("/");
        }

        // Get MBR_Status from cookie (default to 2 for backwards compatibility)
        $status = (int)($request->cookie('astatus') ?? 2);
        $path = $request->path();

        // Status-based routing
        switch ($status) {
            case 0:
                // Registration in progress - redirect to register unless already there
                if (!str_starts_with($path, 'register')) {
                    return redirect('/register');
                }
                break;

            case 1:
                // Questionnaire incomplete - only allow questionnaire access
                if (!str_starts_with($path, 'questionnaire')) {
                    return redirect('/questionnaire');
                }
                break;

            case 9:
                // Suspended account - only allow account page access
                if (!str_starts_with($path, 'account')) {
                    return redirect('/account');
                }
                break;

            case 2:
            default:
                // Active member - full access, no restrictions
                break;
        }

        return $next($request);
    }
}
