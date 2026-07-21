<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RoleName;
use App\Models\Club;
use App\Models\User;
use App\Services\MemberImportService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class HarareDawnMemberSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            DistrictSeeder::class,
            ClubSeeder::class,
            ClassificationSeeder::class,
            RolePermissionSeeder::class,
        ]);

        $club = Club::query()->where('code', 'D-9210')->firstOrFail();

        $actor = User::query()->firstOrCreate(
            ['email' => 'directory-import@hararedawn.test'],
            [
                'name' => 'Directory Import',
                'password' => Hash::make(str()->random(32)),
                'district_id' => $club->district_id,
                'club_id' => $club->id,
                'email_verified_at' => now(),
                'status' => 'active',
                'must_change_password' => false,
            ],
        );

        if (! $actor->hasRole(RoleName::SuperAdmin->value)) {
            $actor->assignRole(RoleName::SuperAdmin->value);
        }

        $actor->forceFill([
            'district_id' => $club->district_id,
            'club_id' => $club->id,
        ])->save();

        $path = database_path('seeders/data/Harare_Dawn_Member_Directory.xlsx');

        if (! is_file($path)) {
            $this->command?->error('Missing seed workbook at '.$path);

            return;
        }

        /** @var MemberImportService $importService */
        $importService = app(MemberImportService::class);

        $result = $importService->importLocalFile(
            user: $actor,
            absolutePath: $path,
            duplicateAction: 'update_existing',
            sheet: 'Members Directory',
        );

        $this->command?->info(sprintf(
            'Harare Dawn members: created=%d updated=%d skipped=%d failed=%d',
            $result['created'],
            $result['updated'],
            $result['skipped'],
            $result['failed'],
        ));

        foreach (array_slice($result['errors'], 0, 20) as $error) {
            $this->command?->warn($error);
        }
    }
}
