import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import {
    type BreadcrumbItem,
    type ClubListItem,
    type DistrictOption,
    type Paginated,
    type SelectOption,
} from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Building2, Eraser, Filter, Pencil, Plus, Search, Users } from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Clubs', href: route('clubs.index') }];

interface ClubsIndexProps {
    clubs: Paginated<ClubListItem>;
    filters: { search: string; status: string; district_id: number | string | null };
    statuses: SelectOption[];
    districts: DistrictOption[];
}

function statusClasses(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300';
        case 'inactive':
            return 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300';
        default:
            return 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300';
    }
}

export default function ClubsIndex({
    clubs,
    filters = { search: '', status: '', district_id: null },
    statuses = [],
    districts = [],
}: ClubsIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [districtId, setDistrictId] = useState(filters.district_id ? String(filters.district_id) : '');

    const rows = clubs?.data ?? [];
    const activeOnPage = useMemo(() => rows.filter((row) => row.status === 'active').length, [rows]);
    const totalMembers = useMemo(
        () => rows.reduce((sum, row) => sum + (row.members_count ?? 0), 0),
        [rows],
    );

    const applyFilters: FormEventHandler = (e) => {
        e.preventDefault();
        router.get(
            route('clubs.index'),
            {
                search: search || undefined,
                status: status || undefined,
                district_id: districtId || undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('');
        setDistrictId('');
        router.get(route('clubs.index'), {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Clubs">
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
                        <div>
                            <p className="text-xs font-semibold tracking-[0.22em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Administration
                            </p>
                            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-4xl">
                                Clubs
                            </h1>
                            <p className="mt-2 text-base text-dawn-ink/70">
                                Rotary clubs within each district and their membership footprint.
                            </p>
                        </div>

                        <Can permission="clubs.create">
                            <Button
                                asChild
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Link href={route('clubs.create')} className="inline-flex items-center gap-2">
                                    <Plus className="size-4" />
                                    Create club
                                </Link>
                            </Button>
                        </Can>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Building2 className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Total</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{clubs.total}</p>
                            <p className="text-sm text-dawn-ink/55">clubs registered</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Active</p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{activeOnPage}</p>
                            <p className="text-sm text-dawn-ink/55">on this page</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Users className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Members</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{totalMembers}</p>
                            <p className="text-sm text-dawn-ink/55">in current view</p>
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
                                    placeholder="Search by name or code"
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

                        {districts.length > 0 && (
                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="district_id" className="text-dawn-ink/70">
                                    District
                                </Label>
                                <Select
                                    value={districtId || 'all'}
                                    onValueChange={(value) => setDistrictId(value === 'all' ? '' : value)}
                                >
                                    <SelectTrigger id="district_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                        <SelectValue placeholder="All districts" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All districts</SelectItem>
                                        {districts.map((district) => (
                                            <SelectItem key={district.id} value={String(district.id)}>
                                                {district.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <div className={`flex gap-2 ${districts.length > 0 ? 'md:col-span-2' : 'md:col-span-4'}`}>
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
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10 hover:text-dawn-navy dark:hover:text-dawn-foam dark:text-dawn-foam dark:hover:text-dawn-foam dark:text-dawn-foam"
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
                                    {clubs.from ?? 0}–{clubs.to ?? 0} of {clubs.total}
                                </span>
                            </p>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 dark:border-white/10 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        <th className="px-5 py-3 font-semibold">Club</th>
                                        <th className="px-5 py-3 font-semibold">Code</th>
                                        <th className="px-5 py-3 font-semibold">District</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 font-semibold">Members</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="px-5 py-16 text-center">
                                                <p className="font-display text-xl text-dawn-navy dark:text-dawn-foam">No clubs found</p>
                                                <p className="mt-1 text-dawn-ink/55">Try clearing filters or create a new club.</p>
                                            </td>
                                        </tr>
                                    ) : (
                                        rows.map((club) => (
                                            <tr
                                                key={club.id}
                                                className="group border-b border-dawn-navy/6 dark:border-white/5 transition-colors last:border-b-0 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                            >
                                                <td className="px-5 py-4 font-semibold text-dawn-navy dark:text-dawn-foam">{club.name}</td>
                                                <td className="px-5 py-4 text-dawn-ink/70">{club.code}</td>
                                                <td className="px-5 py-4 text-dawn-ink/70">
                                                    {club.district?.name ?? '—'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex rounded-sm px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(club.status)}`}
                                                    >
                                                        {club.status_label}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">{club.members_count ?? 0}</td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            size="sm"
                                                            asChild
                                                            className="rounded-sm bg-dawn-blue text-white hover:bg-dawn-navy"
                                                        >
                                                            <Link
                                                                href={route('clubs.show', club.id)}
                                                                className="inline-flex items-center gap-1.5"
                                                            >
                                                                View
                                                                <ArrowRight className="size-3.5" />
                                                            </Link>
                                                        </Button>
                                                        <Can permission="clubs.update">
                                                            <Button
                                                                size="sm"
                                                                asChild
                                                                className="rounded-sm bg-dawn-gold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                                            >
                                                                <Link
                                                                    href={route('clubs.edit', club.id)}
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

                        {clubs.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-5 py-3">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {clubs.current_page} of {clubs.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!clubs.prev_page_url}
                                        asChild={!!clubs.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {clubs.prev_page_url ? (
                                            <Link href={clubs.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!clubs.next_page_url}
                                        asChild={!!clubs.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {clubs.next_page_url ? (
                                            <Link href={clubs.next_page_url} preserveScroll preserveState>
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
