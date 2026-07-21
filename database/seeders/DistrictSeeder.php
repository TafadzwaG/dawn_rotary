<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RecordStatus;
use App\Models\District;
use Illuminate\Database\Seeder;

class DistrictSeeder extends Seeder
{
    public function run(): void
    {
        District::query()->updateOrCreate(
            ['code' => '9210'],
            [
                'name' => 'District 9210',
                'description' => 'Rotary District 9210',
                'status' => RecordStatus::Active,
            ],
        );
    }
}
