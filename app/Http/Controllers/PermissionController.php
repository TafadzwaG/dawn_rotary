<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\PermissionName;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Spatie\Permission\Models\Permission;

final class PermissionController extends Controller
{
    public function index(Request $request): Response
    {
        abort_unless($request->user()?->can(PermissionName::PermissionsViewAny->value), 403);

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

        return Inertia::render('permissions/index', [
            'permissionGroups' => $groups,
            'total' => $permissions->count(),
        ]);
    }
}
