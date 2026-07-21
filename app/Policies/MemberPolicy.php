<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Models\Member;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class MemberPolicy
{
    use ChecksClubScope;

    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::MembersViewAny->value);
    }

    public function view(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersView->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function create(User $user): bool
    {
        if (! $user->can(PermissionName::MembersCreate->value)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return $user->district_id !== null;
        }

        return $user->club_id !== null;
    }

    public function update(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersUpdate->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function archive(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersArchive->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function restore(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersRestore->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function delete(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersDelete->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function import(User $user): bool
    {
        if (! $user->can(PermissionName::MembersImport->value)) {
            return false;
        }

        if ($user->isSuperAdmin()) {
            return true;
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return $user->district_id !== null;
        }

        return $user->club_id !== null;
    }

    public function export(User $user): bool
    {
        return $user->can(PermissionName::MembersExport->value);
    }

    public function viewPrivate(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersViewPrivate->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function viewEmergencyContacts(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersViewEmergencyContacts->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function transfer(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersTransfer->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function managePrivacy(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersManagePrivacy->value)) {
            return false;
        }

        if ($user->member_id !== null && $user->member_id === $member->id) {
            return true;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function manageDocuments(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersManageDocuments->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function managePhoto(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersManagePhoto->value)) {
            return false;
        }

        if ($user->member_id !== null && $user->member_id === $member->id) {
            return true;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function viewHistory(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersViewHistory->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }

    public function viewAuditLog(User $user, Member $member): bool
    {
        if (! $user->can(PermissionName::MembersViewAuditLog->value)) {
            return false;
        }

        return $this->userCanAccessMember($user, $member);
    }
}
