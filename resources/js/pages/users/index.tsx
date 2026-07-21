import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import {
    type BreadcrumbItem,
    type ClubOption,
    type Paginated,
    type SelectOption,
    type UserListItem,
} from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Eraser, Filter, Pencil, Plus, Search, Shield, Users } from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Users',
        href: route('users.index'),
    },
];

interface UsersIndexProps {
    users: Paginated<UserListItem>;
    filters: {
        search: string;
        status: string;
        club_id: number | string | null;
    };
    statuses: SelectOption[];
    clubs: ClubOption[];
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function statusClasses(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300';
        case 'pending':
            return 'bg-amber-500/12 text-amber-800 ring-amber-500/20 dark:text-amber-300';
        case 'suspended':
        case 'locked':
            return 'bg-rose-500/12 text-rose-700 ring-rose-500/20 dark:text-rose-300';
        default:
            return 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300';
    }
}

function roleLabel(role: string): string {
    return role
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export default function UsersIndex({
    users,
    filters = { search: '', status: '', club_id: null },
    statuses = [],
    clubs = [],
}: UsersIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [clubId, setClubId] = useState(filters.club_id ? String(filters.club_id) : '');

    const rows = users?.data ?? [];
    const activeOnPage = useMemo(() => rows.filter((user) => user.status === 'active').length, [rows]);
    const roleCount = useMemo(() => new Set(rows.flatMap((user) => user.roles)).size, [rows]);

    const applyFilters: FormEventHandler = (e) => {
        e.preventDefault();

        router.get(
            route('users.index'),
            {
                search: search || undefined,
                status: status || undefined,
                club_id: clubId || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('');
        setClubId('');
        router.get(route('users.index'), {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Users">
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
                                Users
                            </h1>
                            <p className="mt-2 max-w-xl text-base text-dawn-ink/70">
                                Accounts, roles, and access for Rotary Harare Dawn — keep membership tools in the right
                                hands.
                            </p>
                        </div>

                        <Can permission="users.create">
                            <Button
                                asChild
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Link href={route('users.create')} className="inline-flex items-center gap-2">
                                    <Plus className="size-4" />
                                    Create user
                                </Link>
                            </Button>
                        </Can>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Users className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Total</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{users.total}</p>
                            <p className="text-sm text-dawn-ink/55">accounts in directory</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Shield className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">On this page</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{activeOnPage}</p>
                            <p className="text-sm text-dawn-ink/55">active status</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Roles shown</p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{roleCount}</p>
                            <p className="text-sm text-dawn-ink/55">distinct roles in view</p>
                        </div>
                    </section>

                    <form
                        onSubmit={applyFilters}
                        className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-white/80 dark:bg-dawn-panel/90 p-4 shadow-[0_12px_40px_rgba(11,31,58,0.04)] backdrop-blur-sm md:grid-cols-12 md:items-end"
                    >
                        <div className="grid gap-2 md:col-span-5">
                            <Label htmlFor="search" className="text-dawn-ink/70">
                                Search
                            </Label>
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-dawn-blue dark:text-dawn-sky/60" />
                                <Input
                                    id="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by name or email"
                                    className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel pl-9 focus-visible:ring-dawn-blue"
                                />
                            </div>
                        </div>

                        <div className="grid gap-2 md:col-span-3">
                            <Label htmlFor="status" className="text-dawn-ink/70">
                                Status
                            </Label>
                            <Select value={status || 'all'} onValueChange={(value) => setStatus(value === 'all' ? '' : value)}>
                                <SelectTrigger id="status" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All statuses</SelectItem>
                                    {statuses.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        {clubs.length > 0 && (
                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="club_id" className="text-dawn-ink/70">
                                    Club
                                </Label>
                                <Select
                                    value={clubId || 'all'}
                                    onValueChange={(value) => setClubId(value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger id="club_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                        <SelectValue placeholder="All clubs" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All clubs</SelectItem>
                                        {clubs.map((club) => (
                                            <SelectItem key={club.id} value={String(club.id)}>
                                                {club.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className={`flex gap-2 ${clubs.length > 0 ? 'md:col-span-2' : 'md:col-span-4'}`}>
                            <Button
                                type="submit"
                                className="flex-1 rounded-sm bg-dawn-navy text-white hover:bg-dawn-blue md:flex-none"
                            >
                                <Filter className="size-4" />
                                Apply
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={clearFilters}
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10 hover:text-dawn-navy dark:hover:text-dawn-foam dark:text-dawn-foam"
                            >
                                <Eraser className="size-4" />
                                Clear
                            </Button>
                        </div>
                    </form>

                    <section className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                        <div className="flex items-center justify-between border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-4 py-3 sm:px-5">
                            <p className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                Directory
                                <span className="ml-2 text-dawn-ink/50">
                                    {users.from ?? 0}–{users.to ?? 0} of {users.total}
                                </span>
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 dark:border-white/10 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        <th className="px-5 py-3 font-semibold">Member</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 font-semibold">Roles</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 ? (
                                        <tr>
                                            <td colSpan={4} className="px-5 py-16 text-center">
                                                <p className="font-display text-xl text-dawn-navy dark:text-dawn-foam">No users found</p>
                                                <p className="mt-1 text-dawn-ink/55">Try clearing filters or create a new account.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        rows.map((user, index) => (
                                            <tr
                                                key={user.id}
                                                className="group border-b border-dawn-navy/6 dark:border-white/5 transition-colors last:border-b-0 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                                style={{ animationDelay: `${index * 40}ms` }}
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-dawn-navy text-xs font-semibold tracking-wide text-white">
                                                            {initials(user.name)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-dawn-navy dark:text-dawn-foam">
                                                                {user.name}
                                                            </p>
                                                            <p className="truncate text-dawn-ink/55">{user.email}</p>
                                                            {user.club?.name && (
                                                                <p className="mt-0.5 truncate text-xs text-dawn-blue dark:text-dawn-sky/80">
                                                                    {user.club.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-sm px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(user.status)}`}
                                                    >
                                                        {user.status_label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {user.roles.length > 0 ? (
                                                            user.roles.map((role) => (
                                                                <span
                                                                    key={role}
                                                                    className="rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-dawn-cream/80 dark:bg-white/5 px-2 py-0.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam"
                                                                >
                                                                    {roleLabel(role)}
                                                                </span>
                                                            ))
                                                        ) : (
                                                            <span className="text-dawn-ink/40">No roles</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2 opacity-90 transition group-hover:opacity-100">
                                                        <Button
                                                            size="sm"
                                                            asChild
                                                            className="rounded-sm bg-dawn-blue text-white hover:bg-dawn-navy"
                                                        >
                                                            <Link
                                                                href={route('users.show', user.id)}
                                                                className="inline-flex items-center gap-1.5"
                                                            >
                                                                View
                                                                <ArrowRight className="size-3.5" />
                                                            </Link>
                                                        </Button>
                                                        <Can permission="users.update">
                                                            <Button
                                                                size="sm"
                                                                asChild
                                                                className="rounded-sm bg-dawn-gold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                                            >
                                                                <Link
                                                                    href={route('users.edit', user.id)}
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
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {users.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-5 py-3">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {users.current_page} of {users.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!users.prev_page_url}
                                        asChild={!!users.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {users.prev_page_url ? (
                                            <Link href={users.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!users.next_page_url}
                                        asChild={!!users.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {users.next_page_url ? (
                                            <Link href={users.next_page_url} preserveScroll preserveState>
                                                Next
                                            </Link>
                                        ) : (
                                            <span>Next</span>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
