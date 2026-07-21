<?php

declare(strict_types=1);

namespace Database\Seeders;

use App\Enums\PermissionName;
use App\Enums\RoleName;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        foreach (PermissionName::cases() as $permission) {
            Permission::findOrCreate($permission->value, 'web');
        }

        foreach (RoleName::cases() as $roleName) {
            $role = Role::findOrCreate($roleName->value, 'web');
            $role->syncPermissions($this->permissionsFor($roleName));
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();
    }

    /**
     * @return list<string>
     */
    private function permissionsFor(RoleName $role): array
    {
        return match ($role) {
            RoleName::SuperAdmin => PermissionName::values(),

            RoleName::DistrictOfficer => [
                PermissionName::DashboardView->value,
                PermissionName::DashboardViewDistrictStatistics->value,
                PermissionName::DashboardViewClubStatistics->value,
                PermissionName::MembersViewAny->value,
                PermissionName::MembersView->value,
                PermissionName::MembersExport->value,
                PermissionName::MembersViewHistory->value,
                PermissionName::ClubsViewAny->value,
                PermissionName::ClubsView->value,
                PermissionName::ClubsUpdate->value,
                PermissionName::ClubsManageUsers->value,
                PermissionName::DistrictsViewAny->value,
                PermissionName::DistrictsView->value,
                PermissionName::ClassificationsViewAny->value,
                PermissionName::OrganisationsViewAny->value,
                PermissionName::ReportsView->value,
                PermissionName::ReportsMembers->value,
                PermissionName::ReportsBirthdays->value,
                PermissionName::ReportsAnniversaries->value,
                PermissionName::ReportsClassifications->value,
                PermissionName::ReportsIncompleteProfiles->value,
                PermissionName::ReportsExport->value,
                PermissionName::UsersViewAny->value,
                PermissionName::UsersView->value,
                PermissionName::UsersCreate->value,
                PermissionName::UsersUpdate->value,
                PermissionName::UsersActivate->value,
                PermissionName::UsersSuspend->value,
                PermissionName::UsersAssignRoles->value,
                PermissionName::UsersResetPassword->value,
                PermissionName::NotificationsView->value,
            ],

            RoleName::ClubAdmin => [
                PermissionName::DashboardView->value,
                PermissionName::DashboardViewClubStatistics->value,
                PermissionName::MembersViewAny->value,
                PermissionName::MembersView->value,
                PermissionName::MembersCreate->value,
                PermissionName::MembersUpdate->value,
                PermissionName::MembersArchive->value,
                PermissionName::MembersRestore->value,
                PermissionName::MembersImport->value,
                PermissionName::MembersExport->value,
                PermissionName::MembersViewPrivate->value,
                PermissionName::MembersViewEmergencyContacts->value,
                PermissionName::MembersManagePrivacy->value,
                PermissionName::MembersManageDocuments->value,
                PermissionName::MembersManagePhoto->value,
                PermissionName::MembersViewHistory->value,
                PermissionName::ClubsView->value,
                PermissionName::ClubsUpdate->value,
                PermissionName::ClubsManageUsers->value,
                PermissionName::ClassificationsViewAny->value,
                PermissionName::ClassificationsCreate->value,
                PermissionName::ClassificationsUpdate->value,
                PermissionName::OrganisationsViewAny->value,
                PermissionName::OrganisationsCreate->value,
                PermissionName::OrganisationsUpdate->value,
                PermissionName::ReportsView->value,
                PermissionName::ReportsMembers->value,
                PermissionName::ReportsBirthdays->value,
                PermissionName::ReportsAnniversaries->value,
                PermissionName::ReportsClassifications->value,
                PermissionName::ReportsIncompleteProfiles->value,
                PermissionName::ReportsExport->value,
                PermissionName::UsersViewAny->value,
                PermissionName::UsersView->value,
                PermissionName::UsersCreate->value,
                PermissionName::UsersUpdate->value,
                PermissionName::UsersActivate->value,
                PermissionName::UsersSuspend->value,
                PermissionName::UsersAssignRoles->value,
                PermissionName::UsersResetPassword->value,
                PermissionName::NotificationsView->value,
            ],

            RoleName::ClubSecretary => [
                PermissionName::DashboardView->value,
                PermissionName::DashboardViewClubStatistics->value,
                PermissionName::MembersViewAny->value,
                PermissionName::MembersView->value,
                PermissionName::MembersCreate->value,
                PermissionName::MembersUpdate->value,
                PermissionName::MembersImport->value,
                PermissionName::MembersExport->value,
                PermissionName::MembersViewPrivate->value,
                PermissionName::MembersViewEmergencyContacts->value,
                PermissionName::MembersManageDocuments->value,
                PermissionName::MembersManagePhoto->value,
                PermissionName::MembersViewHistory->value,
                PermissionName::ClubsView->value,
                PermissionName::ClassificationsViewAny->value,
                PermissionName::OrganisationsViewAny->value,
                PermissionName::ReportsView->value,
                PermissionName::ReportsMembers->value,
                PermissionName::ReportsBirthdays->value,
                PermissionName::ReportsAnniversaries->value,
                PermissionName::ReportsExport->value,
                PermissionName::NotificationsView->value,
            ],

            RoleName::Treasurer => [
                PermissionName::DashboardView->value,
                PermissionName::DashboardViewClubStatistics->value,
                PermissionName::MembersViewAny->value,
                PermissionName::MembersView->value,
                PermissionName::ClubsView->value,
                PermissionName::ReportsView->value,
                PermissionName::ReportsMembers->value,
                PermissionName::ReportsExport->value,
                PermissionName::NotificationsView->value,
            ],

            RoleName::Member => [
                PermissionName::DashboardView->value,
                PermissionName::MembersView->value,
                PermissionName::MembersManagePrivacy->value,
                PermissionName::MembersManagePhoto->value,
                PermissionName::NotificationsView->value,
            ],

            RoleName::ReadOnly => [
                PermissionName::DashboardView->value,
                PermissionName::MembersViewAny->value,
                PermissionName::MembersView->value,
                PermissionName::ClubsView->value,
                PermissionName::ReportsView->value,
                PermissionName::ReportsMembers->value,
                PermissionName::ReportsBirthdays->value,
                PermissionName::ReportsAnniversaries->value,
                PermissionName::NotificationsView->value,
            ],
        };
    }
}
