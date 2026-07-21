<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\Classification;
use App\Models\User;

final class ClassificationPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::ClassificationsViewAny->value);
    }

    public function view(User $user, Classification $classification): bool
    {
        return $user->can(PermissionName::ClassificationsViewAny->value);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::ClassificationsCreate->value);
    }

    public function update(User $user, Classification $classification): bool
    {
        return $user->can(PermissionName::ClassificationsUpdate->value);
    }

    public function delete(User $user, Classification $classification): bool
    {
        return $user->can(PermissionName::ClassificationsDelete->value);
    }
}
