<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Models\Club;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class ClubPolicy
{
    use ChecksClubScope;

    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ClubsViewAny->value);
    }

    public function view(User $user, Club $club): bool
    {
        if (! $user->can(PermissionName::ClubsView->value)) {
            return false;
        }

        return $this->userCanAccessClub($user, $club->id);
    }

    public function create(User $user): bool
    {
        if (! $user->can(PermissionName::ClubsCreate->value)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        return $user->hasRole(RoleName::DistrictOfficer->value) && $user->district_id !== null;
    }

    public function update(User $user, Club $club): bool
    {
        if (! $user->can(PermissionName::ClubsUpdate->value)) {
            return false;
        }

        return $this->userCanAccessClub($user, $club->id);
    }

    public function delete(User $user, Club $club): bool
    {
        if (! $user->can(PermissionName::ClubsDelete->value)) {
            return false;
        }

        return $this->userCanAccessClub($user, $club->id);
    }

    public function manageUsers(User $user, Club $club): bool
    {
        if (! $user->can(PermissionName::ClubsManageUsers->value)) {
            return false;
        }

        return $this->userCanAccessClub($user, $club->id);
    }
}
