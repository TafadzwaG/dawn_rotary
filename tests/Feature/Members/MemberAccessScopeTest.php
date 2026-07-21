<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class MemberAccessScopeTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_super_admin_sees_all_members_on_index(): void
    {
        $districtA = District::factory()->create();
        $districtB = District::factory()->create();
        $clubA = Club::factory()->for($districtA)->create();
        $clubB = Club::factory()->for($districtB)->create();

        $memberA = $this->createMemberInClub($clubA);
        $memberB = $this->createMemberInClub($clubB);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->get(route('members.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/index')
                ->has('members.data', 2)
                ->where('members.data', function ($data) use ($memberA, $memberB): bool {
                    $ids = collect($data)->pluck('id')->sort()->values()->all();

                    return $ids === collect([$memberA->id, $memberB->id])->sort()->values()->all();
                })
            );
    }

    public function test_district_officer_only_sees_district_members_on_index(): void
    {
        $districtA = District::factory()->create();
        $districtB = District::factory()->create();
        $clubA = Club::factory()->for($districtA)->create();
        $clubB = Club::factory()->for($districtB)->create();

        $memberInDistrict = $this->createMemberInClub($clubA);
        $this->createMemberInClub($clubB);

        $officer = $this->createUserWithRole(RoleName::DistrictOfficer, [
            'district_id' => $districtA->id,
        ]);

        $this->actingAs($officer)
            ->get(route('members.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/index')
                ->has('members.data', 1)
                ->where('members.data.0.id', $memberInDistrict->id)
            );
    }

    public function test_club_admin_only_sees_club_members_on_index(): void
    {
        $district = District::factory()->create();
        $clubA = Club::factory()->for($district)->create();
        $clubB = Club::factory()->for($district)->create();

        $memberInClub = $this->createMemberInClub($clubA);
        $this->createMemberInClub($clubB);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $clubA->id,
        ]);

        $this->actingAs($clubAdmin)
            ->get(route('members.index'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/index')
                ->has('members.data', 1)
                ->where('members.data.0.id', $memberInClub->id)
            );
    }

    public function test_club_admin_gets_404_for_other_club_member_show(): void
    {
        $district = District::factory()->create();
        $clubA = Club::factory()->for($district)->create();
        $clubB = Club::factory()->for($district)->create();

        $otherClubMember = $this->createMemberInClub($clubB);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $clubA->id,
        ]);

        $this->actingAs($clubAdmin)
            ->get(route('members.show', $otherClubMember))
            ->assertNotFound();
    }

    public function test_read_only_user_cannot_post_member_update(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        $member = $this->createMemberInClub($club);

        $readOnly = $this->createUserWithRole(RoleName::ReadOnly, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($readOnly)
            ->put(route('members.update', $member), [
                'club_id' => $club->id,
                'official_member_id' => $member->official_member_id,
                'first_name' => 'Updated',
                'last_name' => $member->last_name,
                'member_type' => 'active',
                'status' => 'active',
            ])
            ->assertForbidden();
    }

    public function test_member_role_can_view_own_profile_when_member_id_is_set(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        $member = $this->createMemberInClub($club);

        $memberUser = $this->createUserWithRole(RoleName::Member, [
            'district_id' => $district->id,
            'club_id' => $club->id,
            'member_id' => $member->id,
        ]);

        $this->actingAs($memberUser)
            ->get(route('members.show', $member))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/show')
                ->where('member.id', $member->id)
            );
    }
}
