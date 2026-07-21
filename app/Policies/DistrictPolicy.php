<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\District;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class DistrictPolicy
{
    use ChecksClubScope;

    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::DistrictsViewAny->value);
    }

    public function view(User $user, District $district): bool
    {
        if (! $user->can(PermissionName::DistrictsView->value)) {
            return false;
        }

        return $this->userCanAccessDistrict($user, $district->id);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::DistrictsCreate->value);
    }

    public function update(User $user, District $district): bool
    {
        if (! $user->can(PermissionName::DistrictsUpdate->value)) {
            return false;
        }

        return $this->userCanAccessDistrict($user, $district->id);
    }

    public function delete(User $user, District $district): bool
    {
        if (! $user->can(PermissionName::DistrictsDelete->value)) {
            return false;
        }

        return $this->userCanAccessDistrict($user, $district->id);
    }
}
