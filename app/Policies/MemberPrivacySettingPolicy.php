<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\MemberPrivacySetting;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;
use Illuminate\Database\Eloquent\Model;

final class MemberPrivacySettingPolicy
{
    use ChecksClubScope;

    public function view(User $user, MemberPrivacySetting $memberPrivacySetting): bool
    {
        if (! $user->can(PermissionName::MembersViewPrivate->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberPrivacySetting);
    }

    public function update(User $user, MemberPrivacySetting $memberPrivacySetting): bool
    {
        if (! $user->can(PermissionName::MembersManagePrivacy->value)) {
            return false;
        }

        return $this->canAccessRelatedMember($user, $memberPrivacySetting);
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
