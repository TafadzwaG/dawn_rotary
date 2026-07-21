<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RecordStatus;
use App\Models\Club;
use App\Models\District;
use Illuminate\Database\Seeder;

class ClubSeeder extends Seeder
{
    public function run(): void
    {
        $district = District::query()->where('code', '9210')->firstOrFail();

        Club::query()->updateOrCreate(
            [
                'district_id' => $district->id,
                'code' => 'D-9210',
            ],
            [
                'name' => 'Harare Dawn',
                'email' => 'hararedawn@gmail.com',
                'phone' => null,
                'address' => 'Rotary Centre, 60 Colquhoun Street',
                'city' => 'Harare',
                'country' => 'Zimbabwe',
                'status' => RecordStatus::Active,
            ],
        );
    }
}
