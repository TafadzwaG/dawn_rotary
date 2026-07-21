<?php

declare(strict_types=1);

namespace App\Enums;

enum PermissionName: string
{
    // Dashboard
    case DashboardView = 'dashboard.view';
    case DashboardViewDistrictStatistics = 'dashboard.view-district-statistics';
    case DashboardViewClubStatistics = 'dashboard.view-club-statistics';

    // Members
    case MembersViewAny = 'members.view-any';
    case MembersView = 'members.view';
    case MembersCreate = 'members.create';
    case MembersUpdate = 'members.update';
    case MembersArchive = 'members.archive';
    case MembersRestore = 'members.restore';
    case MembersDelete = 'members.delete';
    case MembersTransfer = 'members.transfer';
    case MembersImport = 'members.import';
    case MembersExport = 'members.export';
    case MembersViewPrivate = 'members.view-private';
    case MembersViewEmergencyContacts = 'members.view-emergency-contacts';
    case MembersManagePrivacy = 'members.manage-privacy';
    case MembersManageDocuments = 'members.manage-documents';
    case MembersManagePhoto = 'members.manage-photo';
    case MembersViewHistory = 'members.view-history';
    case MembersViewAuditLog = 'members.view-audit-log';

    // Clubs
    case ClubsViewAny = 'clubs.view-any';
    case ClubsView = 'clubs.view';
    case ClubsCreate = 'clubs.create';
    case ClubsUpdate = 'clubs.update';
    case ClubsDelete = 'clubs.delete';
    case ClubsManageUsers = 'clubs.manage-users';

    // Districts
    case DistrictsViewAny = 'districts.view-any';
    case DistrictsView = 'districts.view';
    case DistrictsCreate = 'districts.create';
    case DistrictsUpdate = 'districts.update';
    case DistrictsDelete = 'districts.delete';

    // Classifications
    case ClassificationsViewAny = 'classifications.view-any';
    case ClassificationsCreate = 'classifications.create';
    case ClassificationsUpdate = 'classifications.update';
    case ClassificationsDelete = 'classifications.delete';

    // Organisations
    case OrganisationsViewAny = 'organisations.view-any';
    case OrganisationsCreate = 'organisations.create';
    case OrganisationsUpdate = 'organisations.update';
    case OrganisationsDelete = 'organisations.delete';

    // Reports
    case ReportsView = 'reports.view';
    case ReportsMembers = 'reports.members';
    case ReportsBirthdays = 'reports.birthdays';
    case ReportsAnniversaries = 'reports.anniversaries';
    case ReportsClassifications = 'reports.classifications';
    case ReportsIncompleteProfiles = 'reports.incomplete-profiles';
    case ReportsAudit = 'reports.audit';
    case ReportsExport = 'reports.export';

    // Users
    case UsersViewAny = 'users.view-any';
    case UsersView = 'users.view';
    case UsersCreate = 'users.create';
    case UsersUpdate = 'users.update';
    case UsersActivate = 'users.activate';
    case UsersSuspend = 'users.suspend';
    case UsersDelete = 'users.delete';
    case UsersAssignRoles = 'users.assign-roles';
    case UsersResetPassword = 'users.reset-password';
    case UsersImpersonate = 'users.impersonate';

    // Roles & permissions
    case RolesViewAny = 'roles.view-any';
    case RolesCreate = 'roles.create';
    case RolesUpdate = 'roles.update';
    case RolesDelete = 'roles.delete';
    case RolesAssignPermissions = 'roles.assign-permissions';
    case PermissionsViewAny = 'permissions.view-any';

    // Settings
    case SettingsView = 'settings.view';
    case SettingsUpdate = 'settings.update';

    // Audit
    case AuditLogsView = 'audit-logs.view';
    case AuditLogsExport = 'audit-logs.export';

    // Notifications
    case NotificationsView = 'notifications.view';
    case NotificationsManage = 'notifications.manage';

    /**
     * @return list<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
