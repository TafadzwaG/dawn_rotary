<?php

declare(strict_types=1);

namespace Tests\Concerns;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use App\Models\User;

trait InteractsWithScopedUsers
{
    protected function createVerifiedUser(array $attributes = []): User
    {
        return User::factory()->create(array_merge([
            'email_verified_at' => now(),
            'must_change_password' => false,
        ], $attributes));
    }

    protected function createUserWithRole(RoleName $role, array $attributes = []): User
    {
        $user = $this->createVerifiedUser($attributes);
        $user->assignRole($role->value);

        return $user;
    }

    /**
     * @return array{district: District, club: Club}
     */
    protected function createDistrictWithClub(): array
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();

        return compact('district', 'club');
    }

    protected function createMemberInClub(Club $club, array $attributes = []): Member
    {
        return Member::factory()->for($club)->create($attributes);
    }

    /**
     * @return array<string, mixed>
     */
    protected function minimalMemberPayload(Club $club, array $overrides = []): array
    {
        return array_merge([
            'club_id' => $club->id,
            'official_member_id' => 'M-1001',
            'first_name' => 'Jane',
            'last_name' => 'Doe',
            'member_type' => 'active',
            'status' => 'active',
            'contacts' => [
                [
                    'contact_type' => 'email',
                    'contact_value' => 'jane@example.com',
                    'is_primary' => true,
                    'visibility' => 'club_members',
                ],
            ],
        ], $overrides);
    }
}
