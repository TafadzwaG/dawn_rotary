<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Enums\ContactType;
use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use App\Models\MemberContact;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class CreateUserFromMemberTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_super_admin_can_create_login_using_member_email(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club, [
            'first_name' => 'Omega',
            'last_name' => 'Chikomo',
        ]);

        MemberContact::factory()->for($member)->create([
            'contact_type' => ContactType::Email,
            'contact_value' => 'omega@example.com',
            'normalised_value' => 'omega@example.com',
            'is_primary' => true,
        ]);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->post(route('members.create-login', $member), [
                'email' => 'omega@example.com',
                'password' => 'TempPass123!',
                'password_confirmation' => 'TempPass123!',
            ])
            ->assertRedirect();

        $user = User::query()->where('email', 'omega@example.com')->first();

        $this->assertNotNull($user);
        $this->assertSame($member->id, $user->member_id);
        $this->assertTrue($user->must_change_password);
        $this->assertTrue($user->hasRole(RoleName::Member->value));
        $this->assertSame($club->id, $user->club_id);
        $this->assertSame($district->id, $user->district_id);
    }

    public function test_super_admin_can_create_login_when_member_has_no_email(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->post(route('members.create-login', $member), [
                'email' => 'new.member@example.com',
                'password' => 'TempPass123!',
                'password_confirmation' => 'TempPass123!',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'email' => 'new.member@example.com',
            'member_id' => $member->id,
            'must_change_password' => true,
        ]);

        $this->assertDatabaseHas('member_contacts', [
            'member_id' => $member->id,
            'contact_type' => ContactType::Email->value,
            'contact_value' => 'new.member@example.com',
        ]);
    }

    public function test_non_super_admin_cannot_create_member_login(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club);

        $clubAdmin = $this->createUserWithRole(RoleName::ClubAdmin, [
            'club_id' => $club->id,
            'district_id' => $district->id,
        ]);

        $this->actingAs($clubAdmin)
            ->post(route('members.create-login', $member), [
                'email' => 'blocked@example.com',
                'password' => 'TempPass123!',
                'password_confirmation' => 'TempPass123!',
            ])
            ->assertForbidden();

        $this->assertDatabaseMissing('users', [
            'email' => 'blocked@example.com',
        ]);
    }

    public function test_cannot_create_second_login_for_same_member(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club);

        User::factory()->create([
            'member_id' => $member->id,
            'email' => 'existing@example.com',
            'club_id' => $club->id,
            'district_id' => $district->id,
        ]);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->from(route('members.show', $member))
            ->post(route('members.create-login', $member), [
                'email' => 'another@example.com',
                'password' => 'TempPass123!',
                'password_confirmation' => 'TempPass123!',
            ])
            ->assertRedirect(route('members.show', $member))
            ->assertSessionHasErrors('member');
    }
}
