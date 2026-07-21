<?php

declare(strict_types=1);

namespace App\Http\Requests\Members\Concerns;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\User;

trait ValidatesMemberScope
{
    protected function userCanAccessClub(?User $user, int $clubId): bool
    {
        if ($user === null) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return Club::query()
                ->whereKey($clubId)
                ->where('district_id', $user->district_id)
                ->exists();
        }

        return $user->belongsToClub($clubId);
    }
}
