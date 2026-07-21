<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\MemberEmployment;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class MemberEmploymentPolicy
{
    use ChecksClubScope;

    public function view(User $user, MemberEmployment $memberEmployment): bool
    {
        if (! $user->can(PermissionName::MembersView->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberEmployment);
    }

    public function create(User $user, MemberEmployment $memberEmployment): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberEmployment);
    }

    public function update(User $user, MemberEmployment $memberEmployment): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberEmployment);
    }

    public function delete(User $user, MemberEmployment $memberEmployment): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberEmployment);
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
