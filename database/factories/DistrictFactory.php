<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\RecordStatus;
use App\Models\District;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<District>
 */
class DistrictFactory extends Factory
{
    protected $model = District::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'District '.fake()->unique()->numberBetween(9000, 9999),
            'code' => (string) fake()->unique()->numberBetween(9000, 9999),
            'description' => fake()->optional()->sentence(),
            'status' => RecordStatus::Active,
        ];
    }
}
