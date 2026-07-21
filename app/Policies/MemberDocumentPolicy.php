<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\MemberDocument;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class MemberDocumentPolicy
{
    use ChecksClubScope;

    public function view(User $user, MemberDocument $memberDocument): bool
    {
        if (! $user->can(PermissionName::MembersView->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberDocument);
    }

    public function create(User $user, MemberDocument $memberDocument): bool
    {
        if (! $user->can(PermissionName::MembersManageDocuments->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberDocument);
    }

    public function update(User $user, MemberDocument $memberDocument): bool
    {
        if (! $user->can(PermissionName::MembersManageDocuments->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberDocument);
    }

    public function delete(User $user, MemberDocument $memberDocument): bool
    {
        if (! $user->can(PermissionName::MembersManageDocuments->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberDocument);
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
