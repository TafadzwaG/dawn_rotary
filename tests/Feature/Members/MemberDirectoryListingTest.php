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

class MemberDirectoryListingTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_show_all_returns_every_matching_member_without_pagination_window(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();

        Member::factory()->for($club)->count(16)->create();

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->get(route('members.index', ['per_page' => 'all']))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('members/index')
                ->where('filters.per_page', 'all')
                ->has('members.data', 16)
                ->where('members.total', 16)
                ->where('members.last_page', 1)
            );
    }

    public function test_export_selected_members_by_ids_downloads_file(): void
    {
        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();

        $selected = $this->createMemberInClub($club, ['first_name' => 'Selected']);
        $this->createMemberInClub($club, ['first_name' => 'Other']);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->get(route('members.export', ['ids' => [$selected->id]]))
            ->assertOk()
            ->assertDownload();
    }
}
