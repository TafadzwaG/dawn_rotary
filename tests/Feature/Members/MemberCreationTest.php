<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Enums\MembershipChangeType;
use App\Enums\RoleName;
use App\Models\Member;
use App\Models\MemberPrivacySetting;
use App\Models\MembershipHistory;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class MemberCreationTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_club_admin_can_create_member_with_minimal_payload(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $payload = $this->minimalMemberPayload($club);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $payload)
            ->assertRedirect();

        $member = Member::query()->where('official_member_id', 'M-1001')->first();
        $this->assertNotNull($member);
        $this->assertSame($club->id, $member->club_id);
        $this->assertSame('Jane', $member->first_name);
        $this->assertSame('Doe', $member->last_name);

        $this->assertDatabaseHas('member_contacts', [
            'member_id' => $member->id,
            'contact_type' => 'email',
            'contact_value' => 'jane@example.com',
        ]);
    }

    public function test_creating_member_creates_privacy_settings(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $this->minimalMemberPayload($club, [
                'official_member_id' => 'M-1002',
            ]))
            ->assertRedirect();

        $member = Member::query()->where('official_member_id', 'M-1002')->firstOrFail();

        $this->assertInstanceOf(MemberPrivacySetting::class, $member->privacySetting);
        $this->assertDatabaseHas('member_privacy_settings', [
            'member_id' => $member->id,
            'show_email' => false,
        ]);
    }

    public function test_creating_member_records_joined_membership_history(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $this->minimalMemberPayload($club, [
                'official_member_id' => 'M-1003',
            ]))
            ->assertRedirect();

        $member = Member::query()->where('official_member_id', 'M-1003')->firstOrFail();

        $this->assertDatabaseHas('membership_histories', [
            'member_id' => $member->id,
            'club_id' => $club->id,
            'change_type' => MembershipChangeType::Joined->value,
        ]);
    }

    public function test_duplicate_official_member_id_is_rejected(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();
        Member::factory()->for($club)->create(['official_member_id' => 'M-DUP-1']);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $this->minimalMemberPayload($club, [
                'official_member_id' => 'M-DUP-1',
            ]))
            ->assertSessionHasErrors('official_member_id');
    }

    public function test_invalid_birthday_month_and_day_is_rejected(): void
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $this->minimalMemberPayload($club, [
                'official_member_id' => 'M-1004',
                'birthday_month' => 2,
                'birthday_day' => 30,
            ]))
            ->assertSessionHasErrors('birthday_day');
    }
}
