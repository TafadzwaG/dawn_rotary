<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\RoleName;
use App\Http\Requests\Users\AssignUserRoleRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;

final class UserRoleController extends Controller
{
    public function update(AssignUserRoleRequest $request, User $user): RedirectResponse
    {
        $actor = $request->user();
        $roleNames = $request->validated('roles');

        if (! $actor->isSuperAdmin()) {
            $roleNames = array_values(array_filter(
                $roleNames,
                fn (string $roleName): bool => $roleName !== RoleName::SuperAdmin->value,
            ));
        }

        $user->syncRoles($roleNames);

        return back()->with('success', 'User roles updated successfully.');
    }
}
