<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\View;
use Symfony\Component\HttpFoundation\Response;

class HandleAppearance
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        // Check appearance cookie (client-set via React)
        $appearance = $request->cookie('appearance');

        // If not set, fall back to adisplaymode cookie (server-set during login)
        // DisplayMode: 1 = Light, 2 = Dark
        if (!$appearance && $request->cookie('adisplaymode')) {
            $appearance = $request->cookie('adisplaymode') === '2' ? 'dark' : 'light';
        }

        View::share('appearance', $appearance ?? 'system');

        return $next($request);
    }
}
