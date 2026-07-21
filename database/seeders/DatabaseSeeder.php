<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            DistrictSeeder::class,
            ClubSeeder::class,
            ClassificationSeeder::class,
            OrganisationSeeder::class,
            AdminUserSeeder::class,
            HarareDawnMemberSeeder::class,
        ]);
    }
}
