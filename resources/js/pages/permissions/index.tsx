import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PermissionGroups } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { KeyRound, Layers, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Permissions',
        href: route('permissions.index'),
    },
];

interface PermissionsIndexProps {
    permissionGroups: PermissionGroups;
    total: number;
}

function groupLabel(group: string): string {
    return group
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export default function PermissionsIndex({ permissionGroups = {}, total = 0 }: PermissionsIndexProps) {
    const [query, setQuery] = useState('');

    const groups = useMemo(() => {
        const entries = Object.entries(permissionGroups);
        const needle = query.trim().toLowerCase();

        if (!needle) {
            return entries;
        }

        return entries
            .map(([group, permissions]) => [
                group,
                permissions.filter(
                    (permission) =>
                        permission.name.toLowerCase().includes(needle) ||
                        permission.label.toLowerCase().includes(needle) ||
                        group.toLowerCase().includes(needle),
                ),
            ] as const)
            .filter(([, permissions]) => permissions.length > 0);
    }, [permissionGroups, query]);

    const visibleCount = useMemo(
        () => groups.reduce((sum, [, permissions]) => sum + permissions.length, 0),
        [groups],
    );

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Permissions">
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
                                Permissions
                            </h1>
                            <p className="mt-2 max-w-xl text-base text-dawn-ink/70">
                                Read-only catalogue of every system ability, grouped by module for clearer access design.
                            </p>
                        </div>

                        <Button
                            asChild
                            variant="outline"
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link href={route('roles.index')} className="inline-flex items-center gap-2">
                                <KeyRound className="size-4" />
                                Manage roles
                            </Link>
                        </Button>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <KeyRound className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Total</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{total}</p>
                            <p className="text-sm text-dawn-ink/55">system permissions</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Layers className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Modules</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                {Object.keys(permissionGroups).length}
                            </p>
                            <p className="text-sm text-dawn-ink/55">permission groups</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Showing</p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{visibleCount}</p>
                            <p className="text-sm text-dawn-ink/55">match current search</p>
                        </div>
                    </section>

                    <div className="relative max-w-xl">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-dawn-blue dark:text-dawn-sky/60" />
                        <input
                            type="search"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Filter permissions by name or module…"
                            className="h-10 w-full rounded-sm border border-dawn-navy/15 dark:border-white/15 bg-white/90 dark:bg-dawn-panel/95 pr-3 pl-9 text-sm text-dawn-navy dark:text-dawn-foam outline-none ring-dawn-blue focus:ring-2"
                        />
                    </div>

                    <div className="grid gap-4">
                        {groups.length === 0 ? (
                            <div className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 px-5 py-16 text-center">
                                <p className="font-display text-xl text-dawn-navy dark:text-dawn-foam">No permissions match</p>
                                <p className="mt-1 text-dawn-ink/55">Try a different search term.</p>
                            </div>
                        ) : (
                            groups.map(([group, permissions]) => (
                                <section
                                    key={group}
                                    className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 shadow-[0_12px_40px_rgba(11,31,58,0.05)]"
                                >
                                    <div className="flex items-center justify-between gap-3 border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-4 py-3 sm:px-5">
                                        <div>
                                            <h2 className="font-display text-lg font-semibold text-dawn-navy dark:text-dawn-foam">
                                                {groupLabel(group)}
                                            </h2>
                                            <p className="text-xs tracking-[0.12em] text-dawn-ink/45 uppercase">
                                                {group}
                                            </p>
                                        </div>
                                        <span className="rounded-sm bg-dawn-navy px-2.5 py-1 text-xs font-semibold text-white">
                                            {permissions.length}
                                        </span>
                                    </div>

                                    <ul className="grid gap-px bg-dawn-navy/5 sm:grid-cols-2 xl:grid-cols-3">
                                        {permissions.map((permission) => (
                                            <li
                                                key={permission.name}
                                                className="bg-white dark:bg-dawn-panel px-4 py-3 transition hover:bg-dawn-mist/70"
                                            >
                                                <p className="font-semibold text-dawn-navy dark:text-dawn-foam">{permission.label}</p>
                                                <p className="mt-1 font-mono text-xs text-dawn-blue dark:text-dawn-sky/80">
                                                    {permission.name}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
