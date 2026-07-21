<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\RoleName;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $admins = [
            [
                'email' => 'admin@hararedawn.test',
                'name' => 'Super Admin',
                'password' => 'password',
            ],
            [
                'email' => 'chipo@providencehumancapital.com',
                'name' => 'Chipiwa',
                'password' => 'Chipiwa@48',
            ],
        ];

        foreach ($admins as $admin) {
            $user = User::query()->updateOrCreate(
                ['email' => $admin['email']],
                [
                    'name' => $admin['name'],
                    'password' => Hash::make($admin['password']),
                    'status' => UserStatus::Active,
                    'must_change_password' => false,
                    'email_verified_at' => now(),
                ],
            );

            $user->syncRoles([RoleName::SuperAdmin->value]);
        }
    }
}
