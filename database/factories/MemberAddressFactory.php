<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\AddressType;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberAddress;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MemberAddress>
 */
class MemberAddressFactory extends Factory
{
    protected $model = MemberAddress::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'member_id' => Member::factory(),
            'address_type' => AddressType::Home,
            'address_line_1' => fake()->streetAddress(),
            'address_line_2' => fake()->optional()->secondaryAddress(),
            'suburb' => fake()->optional()->citySuffix(),
            'city' => fake()->city(),
            'province' => fake()->optional()->state(),
            'country' => fake()->country(),
            'postal_code' => fake()->optional()->postcode(),
            'is_primary' => false,
            'visibility' => VisibilityLevel::ClubOfficers,
        ];
    }
}
