<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\Organisation;
use App\Models\User;

final class OrganisationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::OrganisationsViewAny->value);
    }

    public function view(User $user, Organisation $organisation): bool
    {
        return $user->can(PermissionName::OrganisationsViewAny->value);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::OrganisationsCreate->value);
    }

    public function update(User $user, Organisation $organisation): bool
    {
        return $user->can(PermissionName::OrganisationsUpdate->value);
    }

    public function delete(User $user, Organisation $organisation): bool
    {
        return $user->can(PermissionName::OrganisationsDelete->value);
    }
}
