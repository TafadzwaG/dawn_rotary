<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class UserPolicy
{
    use ChecksClubScope;

    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::UsersViewAny->value);
    }

    public function view(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersView->value)) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    public function create(User $user): bool
    {
        return $user->can(PermissionName::UsersCreate->value);
    }

    public function update(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersUpdate->value)) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    public function delete(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersDelete->value)) {
            return false;
        }

        if (! $this->canManageUser($user, $model)) {
            return false;
        }

        if ($model->isSuperAdmin()) {
            $superAdminCount = User::role(RoleName::SuperAdmin->value)->count();

            if ($superAdminCount <= 1) {
                return false;
            }
        }

        return true;
    }

    public function activate(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersActivate->value)) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    public function suspend(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersSuspend->value)) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    /**
     * @param  array<int, mixed>|null  $roles
     */
    public function assignRoles(User $user, User $model, ?array $roles = null): bool
    {
        if (! $user->can(PermissionName::UsersAssignRoles->value)) {
            return false;
        }

        if (! $this->canManageUser($user, $model)) {
            return false;
        }

        if ($roles !== null) {
            foreach ($roles as $role) {
                $roleName = $role instanceof RoleName ? $role->value : (string) $role;

                if ($roleName === RoleName::SuperAdmin->value && ! $user->isSuperAdmin()) {
                    return false;
                }
            }
        }

        if ($model->isSuperAdmin() && ! $user->isSuperAdmin()) {
            return false;
        }

        return true;
    }

    public function resetPassword(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersResetPassword->value)) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    public function impersonate(User $user, User $model): bool
    {
        if (! $user->can(PermissionName::UsersImpersonate->value)) {
            return false;
        }

        if ($model->isSuperAdmin()) {
            return false;
        }

        return $this->canManageUser($user, $model);
    }

    private function canManageUser(User $actor, User $target): bool
    {
        if ($actor->isSuperAdmin()) {
            return true;
        }

        if ($actor->hasRole(RoleName::DistrictOfficer->value)) {
            if ($target->district_id !== null && $actor->belongsToDistrict($target->district_id)) {
                return true;
            }

            return $this->userCanAccessClub($actor, $target->club_id);
        }

        return $this->userCanAccessClub($actor, $target->club_id);
    }
}
