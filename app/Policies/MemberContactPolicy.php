<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\MemberContact;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class MemberContactPolicy
{
    use ChecksClubScope;

    public function view(User $user, MemberContact $memberContact): bool
    {
        if (! $user->can(PermissionName::MembersView->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberContact);
    }

    public function create(User $user, MemberContact $memberContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberContact);
    }

    public function update(User $user, MemberContact $memberContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberContact);
    }

    public function delete(User $user, MemberContact $memberContact): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberContact);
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
