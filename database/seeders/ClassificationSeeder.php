<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RecordStatus;
use App\Models\Classification;
use Illuminate\Database\Seeder;

class ClassificationSeeder extends Seeder
{
    public function run(): void
    {
        $classifications = [
            ['name' => 'Accounting', 'code' => 'ACCT'],
            ['name' => 'Banking', 'code' => 'BANK'],
            ['name' => 'Education', 'code' => 'EDU'],
            ['name' => 'Engineering', 'code' => 'ENG'],
            ['name' => 'Healthcare', 'code' => 'HLTH'],
            ['name' => 'Information Technology', 'code' => 'IT'],
            ['name' => 'Law', 'code' => 'LAW'],
            ['name' => 'Real Estate', 'code' => 'RE'],
            ['name' => 'Retail', 'code' => 'RTL'],
            ['name' => 'Other', 'code' => 'OTH'],
        ];

        foreach ($classifications as $classification) {
            Classification::query()->updateOrCreate(
                ['name' => $classification['name']],
                [
                    'code' => $classification['code'],
                    'status' => RecordStatus::Active,
                ],
            );
        }
    }
}
