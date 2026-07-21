<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\Member;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class MemberAccessService
{
    use ChecksClubScope;

    public function canAccessClub(User $user, ?int $clubId): bool
    {
        return $this->userCanAccessClub($user, $clubId);
    }

    public function canAccessDistrict(User $user, ?int $districtId): bool
    {
        return $this->userCanAccessDistrict($user, $districtId);
    }

    public function canAccessMember(User $user, Member $member): bool
    {
        return $this->userCanAccessMember($user, $member);
    }

    public function canManageClub(User $user, Club $club): bool
    {
        if (! $this->canAccessClub($user, $club->id)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return (int) $user->district_id === (int) $club->district_id;
        }

        if ($user->club_id !== $club->id) {
            return false;
        }

        return $this->isClubOfficer($user);
    }

    public function isClubOfficer(User $user): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return true;
        }

        return $user->hasAnyRole([
            RoleName::ClubAdmin->value,
            RoleName::ClubSecretary->value,
            RoleName::Treasurer->value,
        ]);
    }

    public function isOwnMemberProfile(User $user, Member $member): bool
    {
        return $user->member_id !== null && $user->member_id === $member->id;
    }

    public function ensureMemberVisible(User $user, Member $member): void
    {
        if (! $this->canAccessMember($user, $member)) {
            abort(404);
        }
    }
}
