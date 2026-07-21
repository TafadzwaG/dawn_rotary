<?php

declare(strict_types=1);

namespace Tests\Feature\Districts;

use App\Enums\RoleName;
use App\Models\District;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class DistrictManagementTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_super_admin_can_create_and_view_districts(): void
    {
        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->post(route('districts.store'), [
                'name' => 'District 9210',
                'code' => '9210',
                'description' => 'Test district',
                'status' => 'active',
            ])
            ->assertRedirect();

        $district = District::query()->where('code', '9210')->first();
        $this->assertNotNull($district);

        $this->actingAs($admin)
            ->get(route('districts.index'))
            ->assertOk();

        $this->actingAs($admin)
            ->get(route('districts.show', $district))
            ->assertOk();
    }

    public function test_district_officer_can_only_view_their_district(): void
    {
        $ownDistrict = District::factory()->create(['code' => '9210']);
        $otherDistrict = District::factory()->create(['code' => '9220']);

        $officer = $this->createUserWithRole(RoleName::DistrictOfficer, [
            'district_id' => $ownDistrict->id,
        ]);

        $this->actingAs($officer)
            ->get(route('districts.show', $ownDistrict))
            ->assertOk();

        $this->actingAs($officer)
            ->get(route('districts.show', $otherDistrict))
            ->assertForbidden();
    }

    public function test_club_admin_cannot_create_district(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->get(route('districts.create'))
            ->assertForbidden();

        $this->actingAs($clubAdmin)
            ->post(route('districts.store'), [
                'name' => 'Unauthorized District',
                'code' => '9999',
                'status' => 'active',
            ])
            ->assertForbidden();
    }
}
