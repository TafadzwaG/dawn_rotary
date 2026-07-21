<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Http\Requests\Roles\StoreRoleRequest;
use App\Http\Requests\Roles\SyncRolePermissionsRequest;
use App\Http\Requests\Roles\UpdateRoleRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

final class RoleController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->can(PermissionName::RolesViewAny->value), 403);

        $roles = Role::query()
            ->where('guard_name', 'web')
            ->withCount('permissions')
            ->orderBy('name')
            ->get()
            ->map(fn (Role $role): array => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions_count' => $role->permissions_count,
                'is_protected' => $role->name === RoleName::SuperAdmin->value,
            ]);

        return Inertia::render('roles/index', [
            'roles' => $roles,
        ]);
    }

    public function create(Request $request): Response
    {
        abort_unless($request->user()?->can(PermissionName::RolesCreate->value), 403);

        return Inertia::render('roles/create', [
            'permissionGroups' => $this->groupedPermissions(),
        ]);
    }

    public function store(StoreRoleRequest $request): RedirectResponse
    {
        $role = Role::query()->create([
            'name' => $request->validated('name'),
            'guard_name' => 'web',
        ]);

        $permissions = $request->validated('permissions') ?? [];

        if ($permissions !== []) {
            $role->syncPermissions($permissions);
        }

        return to_route('roles.edit', $role)->with('success', 'Role created successfully.');
    }

    public function edit(Request $request, Role $role): Response
    {
        abort_unless($request->user()?->can(PermissionName::RolesUpdate->value), 403);

        abort_unless($role->guard_name === 'web', 404);

        $role->load('permissions');

        return Inertia::render('roles/edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name')->values()->all(),
                'is_protected' => $role->name === RoleName::SuperAdmin->value,
            ],
            'permissionGroups' => $this->groupedPermissions(),
        ]);
    }

    public function update(UpdateRoleRequest $request, Role $role): RedirectResponse
    {
        abort_unless($role->guard_name === 'web', 404);

        if ($role->name === RoleName::SuperAdmin->value && $request->validated('name') !== RoleName::SuperAdmin->value) {
            abort(403, 'The super-admin role cannot be renamed.');
        }

        $role->update(['name' => $request->validated('name')]);

        return back()->with('success', 'Role updated successfully.');
    }

    public function syncPermissions(SyncRolePermissionsRequest $request, Role $role): RedirectResponse
    {
        abort_unless($role->guard_name === 'web', 404);

        $role->syncPermissions($request->validated('permissions'));

        return back()->with('success', 'Role permissions updated successfully.');
    }

    public function destroy(Request $request, Role $role): RedirectResponse
    {
        abort_unless($request->user()?->can(PermissionName::RolesDelete->value), 403);
        abort_unless($role->guard_name === 'web', 404);

        if ($role->name === RoleName::SuperAdmin->value) {
            abort(403, 'The super-admin role cannot be deleted.');
        }

        $role->delete();

        return to_route('roles.index')->with('success', 'Role deleted successfully.');
    }

    /**
     * @return array<string, list<array{name: string, label: string}>>
     */
    private function groupedPermissions(): array
    {
        $permissions = Permission::query()
            ->where('guard_name', 'web')
            ->orderBy('name')
            ->get();

        $groups = [];

        foreach ($permissions as $permission) {
            $prefix = str_contains($permission->name, '.')
                ? (string) str($permission->name)->before('.')
                : 'general';

            $groups[$prefix][] = [
                'name' => $permission->name,
                'label' => (string) str($permission->name)->replace(['.', '-'], ' ')->title(),
            ];
        }

        ksort($groups);

        return $groups;
    }
}
