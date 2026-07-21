<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\User;

final class ReportPolicy
{
    public function view(User $user): bool
    {
        return $user->can(PermissionName::ReportsView->value);
    }

    public function export(User $user): bool
    {
        return $user->can(PermissionName::ReportsExport->value);
    }
}
