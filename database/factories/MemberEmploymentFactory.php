<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberEmployment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MemberEmployment>
 */
class MemberEmploymentFactory extends Factory
{
    protected $model = MemberEmployment::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'member_id' => Member::factory(),
            'organisation_id' => null,
            'organisation_name' => fake()->company(),
            'position' => fake()->optional()->jobTitle(),
            'department' => fake()->optional()->word(),
            'business_address' => fake()->optional()->address(),
            'office_phone' => fake()->optional()->e164PhoneNumber(),
            'website' => fake()->optional()->url(),
            'started_at' => fake()->optional()->date(),
            'ended_at' => null,
            'is_current' => true,
            'visibility' => VisibilityLevel::ClubMembers,
        ];
    }
}
