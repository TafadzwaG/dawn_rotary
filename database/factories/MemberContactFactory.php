<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\ContactType;
use App\Enums\VisibilityLevel;
use App\Models\Member;
use App\Models\MemberContact;
use App\Support\EmailNormalizer;
use App\Support\PhoneNumberNormalizer;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<MemberContact>
 */
class MemberContactFactory extends Factory
{
    protected $model = MemberContact::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = fake()->randomElement(ContactType::cases());
        $value = $type->isEmail()
            ? fake()->unique()->safeEmail()
            : ($type->isPhone() ? fake()->e164PhoneNumber() : fake()->url());

        $normalised = $type->isEmail()
            ? EmailNormalizer::normalize($value)
            : ($type->isPhone() ? PhoneNumberNormalizer::normalize($value) : strtolower($value));

        return [
            'member_id' => Member::factory(),
            'contact_type' => $type,
            'contact_value' => $value,
            'normalised_value' => $normalised,
            'label' => null,
            'is_primary' => false,
            'is_verified' => false,
            'visibility' => VisibilityLevel::ClubMembers,
        ];
    }
}
