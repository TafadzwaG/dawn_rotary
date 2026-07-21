<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\EmergencyContact;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class EmergencyContactPolicy
{
    use ChecksClubScope;

    public function view(User $user, EmergencyContact $emergencyContact): bool
    {
        if (! $user->can(PermissionName::MembersViewEmergencyContacts->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $emergencyContact);
    }

    public function create(User $user, EmergencyContact $emergencyContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $emergencyContact);
    }

    public function update(User $user, EmergencyContact $emergencyContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $emergencyContact);
    }

    public function delete(User $user, EmergencyContact $emergencyContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $emergencyContact);
    }

    private function canAccessRelatedMember(User $user, Model $model): bool
    {
        $member = $model->member;

        if ($member === null) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }
}
