<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;

class LogSensitiveDataAccess
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next, string $resource = 'sensitive'): Response
    {
        $response = $next($request);

        if ($request->user()) {
            activity()
                ->causedBy($request->user())
                ->withProperties([
                    'resource' => $resource,
                    'path' => $request->path(),
                    'method' => $request->method(),
                    'ip' => $request->ip(),
                ])
                ->log('Sensitive data accessed');

            Log::info('Sensitive data access', [
                'user_id' => $request->user()->id,
                'resource' => $resource,
                'path' => $request->path(),
            ]);
        }

        return $response;
    }
}
