<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Enums\RecordStatus;
use App\Models\Classification;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Classification>
 */
class ClassificationFactory extends Factory
{
    protected $model = Classification::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->jobTitle();

        return [
            'name' => $name,
            'code' => strtoupper(substr(preg_replace('/\W+/', '', $name) ?? 'CLS', 0, 8)).fake()->unique()->numerify('##'),
            'description' => fake()->optional()->sentence(),
            'status' => RecordStatus::Active,
        ];
    }
}
