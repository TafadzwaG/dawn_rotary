<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RecordStatus;
use App\Models\Organisation;
use Illuminate\Database\Seeder;

class OrganisationSeeder extends Seeder
{
    public function run(): void
    {
        $organisations = [
            'Rotary International',
            'Rotary Foundation',
        ];

        foreach ($organisations as $name) {
            Organisation::query()->updateOrCreate(
                ['normalised_name' => strtolower(preg_replace('/\s+/', ' ', trim($name)) ?? $name)],
                [
                    'name' => $name,
                    'status' => RecordStatus::Active,
                ],
            );
        }
    }
}
