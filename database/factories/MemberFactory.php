<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\MemberStatus;
use App\Enums\MemberType;
use App\Models\Club;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Member>
 */
class MemberFactory extends Factory
{
    protected $model = Member::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'club_id' => Club::factory(),
            'classification_id' => null,
            'official_member_id' => 'M-'.fake()->unique()->numerify('######'),
            'first_name' => fake()->firstName(),
            'middle_name' => fake()->optional(0.3)->firstName(),
            'last_name' => fake()->lastName(),
            'preferred_name' => fake()->optional(0.2)->firstName(),
            'family_listing' => fake()->optional(0.2)->lastName(),
            'member_type' => MemberType::Active,
            'status' => MemberStatus::Active,
            'member_since' => fake()->optional()->date(),
            'birthday_month' => fake()->optional()->numberBetween(1, 12),
            'birthday_day' => fake()->optional()->numberBetween(1, 28),
            'anniversary_month' => fake()->optional()->numberBetween(1, 12),
            'anniversary_day' => fake()->optional()->numberBetween(1, 28),
            'occupation' => fake()->optional()->jobTitle(),
            'notes' => null,
        ];
    }

    public function archived(): static
    {
        return $this->state(fn (): array => [
            'status' => MemberStatus::Archived,
            'archived_at' => now(),
        ]);
    }
}
