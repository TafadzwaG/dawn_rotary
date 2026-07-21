<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Models\ImportBatch;
use App\Models\User;
use App\Policies\Concerns\ChecksClubScope;

final class ImportBatchPolicy
{
    use ChecksClubScope;

    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::MembersImport->value);
    }

    public function view(User $user, ImportBatch $importBatch): bool
    {
        if (! $user->can(PermissionName::MembersImport->value)) {
            return false;
        }

        return $this->canAccessImportBatch($user, $importBatch);
    }

    public function create(User $user): bool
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

    public function delete(User $user, ImportBatch $importBatch): bool
    {
        if (! $user->can(PermissionName::MembersImport->value)) {
            return false;
        }

        return $this->canAccessImportBatch($user, $importBatch);
    }

    private function canAccessImportBatch(User $user, ImportBatch $importBatch): bool
    {
        if ($user->isSuperAdmin()) {
            return true;
        }

        $clubId = $importBatch->club_id ?? null;

        if ($clubId !== null) {
            return $this->userCanAccessClub($user, (int) $clubId);
        }

        if ($user->hasRole(RoleName::DistrictOfficer->value)) {
            return $user->district_id !== null;
        }

        return $user->club_id !== null;
    }
}
