<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class IsAdmin
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user(); // يجي من auth:api middleware

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        if (($user->role ?? 'user') !== 'admin') {
            return response()->json(['message' => 'Forbidden (Admin only)'], 403);
        }

        return $next($request);
    }
}
