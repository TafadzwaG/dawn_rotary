<?php

declare(strict_types=1);

namespace App\Policies;

use App\Enums\PermissionName;
use App\Models\Setting;
use App\Models\User;

final class SettingPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(PermissionName::SettingsView->value);
    }

    public function view(User $user, Setting $setting): bool
    {
        return $user->can(PermissionName::SettingsView->value);
    }

    public function update(User $user, Setting $setting): bool
    {
        return $user->can(PermissionName::SettingsUpdate->value);
    }
}
