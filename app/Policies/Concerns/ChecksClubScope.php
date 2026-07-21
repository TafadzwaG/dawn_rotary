<?php

declare(strict_types=1);

namespace App\Policies\Concerns;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\Member;
use App\Models\User;

trait ChecksClubScope
{
    protected function userCanAccessClub(User $user, ?int $clubId): bool
    {
        if ($clubId === null) {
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

    protected function userCanAccessDistrict(User $user, ?int $districtId): bool
    {
        if ($districtId === null) {
            return false;
        }

        return $user->belongsToDistrict($districtId);
    }

    protected function userCanAccessMember(User $user, Member $member): bool
    {
        if ($user->member_id !== null && $user->member_id === $member->id) {
            return true;
        }

        return $this->userCanAccessClub($user, $member->club_id);
    }
}
