<?php

declare(strict_types=1);

namespace Tests\Feature\Authorization;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Gate;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RolePermissionTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_roles_and_permissions_are_seeded(): void
    {
        foreach (RoleName::cases() as $role) {
            $this->assertDatabaseHas('roles', ['name' => $role->value, 'guard_name' => 'web']);
        }

        $this->assertDatabaseHas('permissions', [
            'name' => PermissionName::DashboardView->value,
            'guard_name' => 'web',
        ]);
    }

    public function test_super_admin_bypasses_gates(): void
    {
        $user = User::factory()->create();
        $user->assignRole(RoleName::SuperAdmin->value);

        $this->assertTrue(Gate::forUser($user)->allows('non-existent-ability'));
    }

    public function test_member_cannot_view_users_index(): void
    {
        $user = User::factory()->create();
        $user->assignRole(RoleName::Member->value);

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertForbidden();
    }

    public function test_club_admin_can_view_users_index(): void
    {
        $user = User::factory()->create();
        $user->assignRole(RoleName::ClubAdmin->value);

        $this->actingAs($user)
            ->get(route('users.index'))
            ->assertOk();
    }

    public function test_super_admin_role_cannot_be_deleted(): void
    {
        $admin = User::factory()->create();
        $admin->assignRole(RoleName::SuperAdmin->value);
        $role = Role::findByName(RoleName::SuperAdmin->value, 'web');

        $this->actingAs($admin)
            ->delete(route('roles.destroy', $role))
            ->assertForbidden();

        $this->assertDatabaseHas('roles', ['name' => RoleName::SuperAdmin->value]);
    }
}
