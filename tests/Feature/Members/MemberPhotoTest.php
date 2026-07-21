<?php

declare(strict_types=1);

namespace Tests\Feature\Members;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\District;
use App\Models\Member;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\Concerns\InteractsWithScopedUsers;
use Tests\TestCase;

class MemberPhotoTest extends TestCase
{
    use InteractsWithScopedUsers;
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RolePermissionSeeder::class);
    }

    public function test_photo_is_stored_using_the_member_name(): void
    {
        Storage::fake('local');

        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club, [
            'first_name' => 'Olivia',
            'middle_name' => null,
            'last_name' => 'Chikomo',
        ]);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);
        $file = UploadedFile::fake()->image('portrait.jpg', 400, 400);

        $this->actingAs($admin)
            ->post(route('members.photo.store', $member), [
                'photo' => $file,
            ])
            ->assertRedirect();

        $member->refresh();

        $this->assertSame(
            "members/{$member->id}/photos/olivia-chikomo.jpg",
            $member->profile_photo_path,
        );
        Storage::disk('local')->assertExists($member->profile_photo_path);
    }

    public function test_uploaded_photo_can_be_viewed(): void
    {
        Storage::fake('local');

        $district = District::factory()->create();
        $club = Club::factory()->for($district)->create();
        $member = $this->createMemberInClub($club, [
            'first_name' => 'Olivia',
            'last_name' => 'Chikomo',
        ]);

        $path = "members/{$member->id}/photos/olivia-chikomo.jpg";
        Storage::disk('local')->put($path, 'fake-image-bytes');
        $member->update(['profile_photo_path' => $path]);

        $admin = $this->createUserWithRole(RoleName::SuperAdmin);

        $this->actingAs($admin)
            ->get(route('members.photo.show', $member))
            ->assertOk();
    }
}
