import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type RoleListItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { KeyRound, Lock, Pencil, Plus, Shield } from 'lucide-react';
import { useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Roles',
        href: route('roles.index'),
    },
];

interface RolesIndexProps {
    roles: RoleListItem[];
}

function roleLabel(name: string): string {
    return name
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export default function RolesIndex({ roles = [] }: RolesIndexProps) {
    const totalPermissions = useMemo(
        () => roles.reduce((sum, role) => sum + role.permissions_count, 0),
        [roles],
    );
    const protectedCount = useMemo(() => roles.filter((role) => role.is_protected).length, [roles]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Roles">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=fraunces:600,700|source-sans-3:400,500,600,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="font-landing relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-2xl">
                            <p className="text-xs font-semibold tracking-[0.22em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Administration
                            </p>
                            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-4xl">
                                Roles
                            </h1>
                            <p className="mt-2 max-w-xl text-base text-dawn-ink/70">
                                Define who can do what across the club directory — from members to super administrators.
                            </p>
                        </div>

                        <Can permission="roles.create">
                            <Button
                                asChild
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Link href={route('roles.create')} className="inline-flex items-center gap-2">
                                    <Plus className="size-4" />
                                    Create role
                                </Link>
                            </Button>
                        </Can>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Shield className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Roles</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{roles.length}</p>
                            <p className="text-sm text-dawn-ink/55">defined in the system</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <KeyRound className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Assignments</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{totalPermissions}</p>
                            <p className="text-sm text-dawn-ink/55">permission links total</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Lock className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Protected</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{protectedCount}</p>
                            <p className="text-sm text-dawn-ink/55">system-critical roles</p>
                        </div>
                    </section>

                    <section className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                        <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-4 py-3 sm:px-5">
                            <p className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">Role directory</p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[640px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 dark:border-white/10 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        <th className="px-5 py-3 font-semibold">Role</th>
                                        <th className="px-5 py-3 font-semibold">Permissions</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {roles.length === 0 ? (
                                        <tr>
                                            <td colSpan={3} className="px-5 py-16 text-center">
                                                <p className="font-display text-xl text-dawn-navy dark:text-dawn-foam">No roles found</p>
                                                <p className="mt-1 text-dawn-ink/55">Create a role to get started.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        roles.map((role) => {
                                            const max = Math.max(...roles.map((r) => r.permissions_count), 1);
                                            const width = Math.round((role.permissions_count / max) * 100);

                                            return (
                                                <tr
                                                    key={role.id}
                                                    className="group border-b border-dawn-navy/6 dark:border-white/5 transition-colors last:border-b-0 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                                >
                                                    <td className="px-5 py-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                                                <Shield className="size-4" />
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                                    {roleLabel(role.name)}
                                                                </p>
                                                                <p className="font-mono text-xs text-dawn-ink/45">
                                                                    {role.name}
                                                                </p>
                                                                {role.is_protected && (
                                                                    <span className="mt-1 inline-flex items-center gap-1 rounded-sm bg-amber-500/12 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-500/20">
                                                                        <Lock className="size-3" />
                                                                        Protected
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="max-w-xs">
                                                            <div className="mb-1.5 flex items-baseline justify-between gap-3">
                                                                <span className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                                    {role.permissions_count}
                                                                </span>
                                                                <span className="text-xs text-dawn-ink/45">permissions</span>
                                                            </div>
                                                            <div className="h-1.5 overflow-hidden rounded-full bg-dawn-mist dark:bg-dawn-panel">
                                                                <div
                                                                    className="h-full rounded-full bg-gradient-to-r from-dawn-blue to-dawn-gold"
                                                                    style={{ width: `${width}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-5 py-4">
                                                        <div className="flex justify-end">
                                                            <Can permission="roles.update">
                                                                <Button
                                                                    size="sm"
                                                                    asChild
                                                                    className="rounded-sm bg-dawn-gold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                                                >
                                                                    <Link
                                                                        href={route('roles.edit', role.id)}
                                                                        className="inline-flex items-center gap-1.5"
                                                                    >
                                                                        <Pencil className="size-3.5" />
                                                                        Edit
                                                                    </Link>
                                                                </Button>
                                                            </Can>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
