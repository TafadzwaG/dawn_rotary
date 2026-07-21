<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureDistrictAccess
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || $user->isSuperAdmin()) {
            return $next($request);
        }

        $districtId = $request->route('district')?->id
            ?? $request->route('district')
            ?? $request->input('district_id');

        if ($districtId === null) {
            return $next($request);
        }

        if (! $user->belongsToDistrict((int) $districtId)) {
            abort(403);
        }

        return $next($request);
    }
}
