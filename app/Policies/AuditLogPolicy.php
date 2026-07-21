<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\User;
use Spatie\Activitylog\Models\Activity;

final class AuditLogPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::AuditLogsView->value);
    }

    public function view(User $user, Activity $activity): bool
    {
        return $user->can(PermissionName::AuditLogsView->value);
    }

    public function export(User $user): bool
    {
        return $user->can(PermissionName::AuditLogsExport->value);
    }
}
