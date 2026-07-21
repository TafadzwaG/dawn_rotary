import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { usePermissions } from '@/hooks/use-permissions';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import {
    Building2,
    KeyRound,
    LayoutGrid,
    MapPinned,
    Shield,
    Tags,
    UserRound,
    Users,
} from 'lucide-react';
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        url: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Members',
        url: '/members',
        icon: UserRound,
        permission: 'members.view-any',
    },
    {
        title: 'Clubs',
        url: '/clubs',
        icon: Building2,
        permission: 'clubs.view-any',
    },
    {
        title: 'Districts',
        url: '/districts',
        icon: MapPinned,
        permission: 'districts.view-any',
    },
    {
        title: 'Classifications',
        url: '/classifications',
        icon: Tags,
        permission: 'classifications.view-any',
    },
    {
        title: 'Organisations',
        url: '/organisations',
        icon: Building2,
        permission: 'organisations.view-any',
    },
];

const adminNavItems: NavItem[] = [
    {
        title: 'Users',
        url: '/users',
        icon: Users,
        permission: 'users.view-any',
    },
    {
        title: 'Roles',
        url: '/roles',
        icon: Shield,
        permission: 'roles.view-any',
    },
    {
        title: 'Permissions',
        url: '/permissions',
        icon: KeyRound,
        permission: 'permissions.view-any',
    },
];

export function AppSidebar() {
    const { hasPermission } = usePermissions();

    const visibleMainItems = mainNavItems.filter((item) => !item.permission || hasPermission(item.permission));
    const visibleAdminItems = adminNavItems.filter((item) => !item.permission || hasPermission(item.permission));

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={visibleMainItems} />
            </SidebarContent>

            <SidebarFooter>
                {visibleAdminItems.length > 0 && (
                    <NavMain items={visibleAdminItems} label="Administration" className="mt-auto" />
                )}
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
