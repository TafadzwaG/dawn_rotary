<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\VisibilityLevel;
use App\Models\EmergencyContact;
use App\Models\Member;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<EmergencyContact>
 */
class EmergencyContactFactory extends Factory
{
    protected $model = EmergencyContact::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'member_id' => Member::factory(),
            'name' => fake()->name(),
            'relationship' => fake()->optional()->randomElement(['Spouse', 'Sibling', 'Parent', 'Friend']),
            'phone' => fake()->optional()->e164PhoneNumber(),
            'alternative_phone' => fake()->optional()->e164PhoneNumber(),
            'email' => fake()->optional()->safeEmail(),
            'address' => fake()->optional()->address(),
            'is_primary' => false,
            'visibility' => VisibilityLevel::ClubOfficers,
        ];
    }
}
