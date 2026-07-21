<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Enums\RoleName;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class MemberPrivacyTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    private const PRIVATE_EMAIL = 'private.member@example.com';

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_private_email_is_hidden_from_read_only_viewer(): void
    {
        ['district' => $district, 'club' => $club, 'member' => $member] = $this->createMemberWithPrivateEmail();

        $readOnly = $this->createUserWithRole(RoleName::ReadOnly, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($readOnly)
            ->get(route('members.show', $member))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/show')
                ->where('member.contacts', fn ($contacts): bool => $this->contactsExcludePrivateEmail($contacts))
            );
    }

    public function test_private_email_is_hidden_from_another_member_without_view_private(): void
    {
        ['district' => $district, 'club' => $club, 'member' => $member] = $this->createMemberWithPrivateEmail();

        $otherMember = $this->createMemberInClub($club, [
            'official_member_id' => 'M-OTHER-1',
        ]);

        $memberUser = $this->createUserWithRole(RoleName::Member, [
            'district_id' => $district->id,
            'club_id' => $club->id,
            'member_id' => $otherMember->id,
        ]);

        $this->actingAs($memberUser)
            ->get(route('members.show', $member))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/show')
                ->where('member.contacts', fn ($contacts): bool => $this->contactsExcludePrivateEmail($contacts))
            );
    }

    /**
     * @return array{district: \App\Models\District, club: \App\Models\Club, member: \App\Models\Member}
     */
    private function createMemberWithPrivateEmail(): array
    {
        ['district' => $district, 'club' => $club] = $this->createDistrictWithClub();

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'district_id' => $district->id,
            'club_id' => $club->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.store'), $this->minimalMemberPayload($club, [
                'official_member_id' => 'M-PRIV-1',
                'privacy' => [
                    'show_email' => false,
                ],
                'contacts' => [
                    [
                        'contact_type' => 'email',
                        'contact_value' => self::PRIVATE_EMAIL,
                        'is_primary' => true,
                        'visibility' => 'private',
                    ],
                ],
            ]))
            ->assertRedirect();

        $member = \App\Models\Member::query()->where('official_member_id', 'M-PRIV-1')->firstOrFail();

        return compact('district', 'club', 'member');
    }

    private function contactsExcludePrivateEmail(mixed $contacts): bool
    {
        if (! is_array($contacts)) {
            return true;
        }

        foreach ($contacts as $contact) {
            if (! is_array($contact)) {
                continue;
            }

            if (($contact['contact_value'] ?? null) === self::PRIVATE_EMAIL) {
                return false;
            }
        }

        return true;
    }
}
