<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\MemberAddress;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class MemberAddressPolicy
{
    use ChecksClubScope;

    public function view(User $user, MemberAddress $memberAddress): bool
    {
        if (! $user->can(PermissionName::MembersView->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberAddress);
    }

    public function create(User $user, MemberAddress $memberAddress): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberAddress);
    }

    public function update(User $user, MemberAddress $memberAddress): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberAddress);
    }

    public function delete(User $user, MemberAddress $memberAddress): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberAddress);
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
