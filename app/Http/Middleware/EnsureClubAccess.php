<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Enums\RoleName;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureClubAccess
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

        $clubId = $request->route('club')?->id
            ?? $request->route('club')
            ?? $request->input('club_id');

        if ($clubId === null) {
            return $next($request);
        }

        $clubId = (int) $clubId;

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            $club = \App\Models\Club::query()->find($clubId);
            if ($club && (int) ($club->district_id ?? 0) === (int) $user->district_id) {
                return $next($request);
            }

            abort(403);
        }

        if (! $user->belongsToClub($clubId)) {
            abort(403);
        }

        return $next($request);
    }
}
