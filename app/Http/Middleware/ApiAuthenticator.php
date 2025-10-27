<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ApiAuthenticator
{

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $auth = $request->header('Authorization');

        if(!empty($auth)){
            
            $token = explode(" ", $auth);
            if(isset($token[1]) && $token[1] == config("app.piehost_secret")){
                return $next($request);
            }

        }

       
        return abort(403);
    }


}
