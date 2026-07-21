<?php

declare(strict_types=1);

namespace Tests\Feature\DataScope;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ClubScopeTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_club_admin_cannot_view_user_from_another_club(): void
    {
        $district = District::query()->create(['name' => 'D9210', 'code' => '9210', 'status' => 'active']);
        $clubA = Club::query()->create([
            'district_id' => $district->id,
            'name' => 'Club A',
            'code' => 'CLUB-A',
            'status' => 'active',
        ]);
        $clubB = Club::query()->create([
            'district_id' => $district->id,
            'name' => 'Club B',
            'code' => 'CLUB-B',
            'status' => 'active',
        ]);

        $admin = User::factory()->create(['club_id' => $clubA->id, 'district_id' => $district->id]);
        $admin->assignRole(RoleName::ClubAdmin->value);

        $sameClubUser = User::factory()->create(['club_id' => $clubA->id]);
        $otherClubUser = User::factory()->create(['club_id' => $clubB->id]);

        $this->actingAs($admin)
            ->get(route('users.show', $sameClubUser))
            ->assertOk();

        $this->actingAs($admin)
            ->get(route('users.show', $otherClubUser))
            ->assertForbidden();
    }
}
