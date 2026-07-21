<?php

declare(strict_types=1);

namespace Tests\Feature\Clubs;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class ClubManagementTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_club_codes_must_be_unique_within_district(): void
    {
        $district = District::factory()->create();
        Club::factory()->for($district)->create(['code' => 'RC-001']);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->post(route('clubs.store'), [
                'district_id' => $district->id,
                'name' => 'Duplicate Code Club',
                'code' => 'RC-001',
                'status' => 'active',
            ])
            ->assertSessionHasErrors('code');
    }

    public function test_club_admin_cannot_access_another_club_show(): void
    {
        $district = District::factory()->create();
        $clubA = Club::factory()->for($district)->create();
        $clubB = Club::factory()->for($district)->create();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $clubA->id,
        ]);

        $this->actingAs($clubAdmin)
            ->get(route('clubs.show', $clubA))
            ->assertOk();

        $this->actingAs($clubAdmin)
            ->get(route('clubs.show', $clubB))
            ->assertForbidden();
    }
}
