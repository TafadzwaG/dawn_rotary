<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Actions\Members\ArchiveMemberAction;
use App\Actions\Members\RestoreMemberAction;
use App\Enums\MemberStatus;
use App\Enums\MembershipChangeType;
use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use App\Models\MembershipHistory;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class MemberLifecycleTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_updating_status_creates_membership_history(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        $member = $this->createMemberInClub($club, ['status' => MemberStatus::Active]);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->put(route('members.status.update', $member), [
                'status' => MemberStatus::Inactive->value,
                'reason' => 'Taking a break',
            ])
            ->assertRedirect(route('members.show', $member));

        $member->refresh();
        $this->assertSame(MemberStatus::Inactive, $member->status);

        $this->assertDatabaseHas('membership_histories', [
            'member_id' => $member->id,
            'change_type' => MembershipChangeType::Resigned->value,
            'previous_status' => MemberStatus::Active->value,
            'status' => MemberStatus::Inactive->value,
        ]);
    }

    public function test_destroy_archives_member_via_archive_member_action(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        $member = $this->createMemberInClub($club);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->delete(route('members.destroy', $member), [
                'reason' => 'Left the club',
            ])
            ->assertRedirect(route('members.index'));

        $member->refresh();
        $this->assertSame(MemberStatus::Archived, $member->status);
        $this->assertNotNull($member->archived_at);

        $this->assertDatabaseHas('membership_histories', [
            'member_id' => $member->id,
            'change_type' => MembershipChangeType::Archived->value,
            'previous_status' => MemberStatus::Active->value,
        ]);
    }

    public function test_restore_member_action_restores_archived_member(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        $member = $this->createMemberInClub($club)->fresh();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        app(ArchiveMemberAction::class)->execute($clubAdmin, $member, 'Temporary archive');

        $member->refresh();
        $this->assertSame(MemberStatus::Archived, $member->status);

        app(RestoreMemberAction::class)->execute($clubAdmin, $member->fresh(), 'Returned');

        $member->refresh();
        $this->assertSame(MemberStatus::Active, $member->status);
        $this->assertNull($member->archived_at);

        $this->assertTrue(
            MembershipHistory::query()
                ->where('member_id', $member->id)
                ->where('change_type', MembershipChangeType::Restored->value)
                ->exists()
        );
    }

    public function test_transfer_creates_history_with_previous_club_id(): void
    {
        $district = District::factory()->create();
        $sourceClub = Club::factory()->for($district)->create();
        $destinationClub = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($sourceClub);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->post(route('members.transfer', $member), [
                'destination_club_id' => $destinationClub->id,
                'reason' => 'Relocated',
            ])
            ->assertRedirect(route('members.show', $member));

        $member->refresh();
        $this->assertSame($destinationClub->id, $member->club_id);

        $this->assertDatabaseHas('membership_histories', [
            'member_id' => $member->id,
            'club_id' => $destinationClub->id,
            'previous_club_id' => $sourceClub->id,
            'change_type' => MembershipChangeType::Transferred->value,
        ]);
    }
}
