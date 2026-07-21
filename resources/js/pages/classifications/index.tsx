import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ClassificationListItem, type Paginated, type SelectOption } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Eraser,
    Eye,
    Filter,
    Layers,
    Pencil,
    Plus,
    Search,
    Users,
} from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Classifications', href: route('classifications.index') }];

interface ClassificationsIndexProps {
    classifications: Paginated<ClassificationListItem>;
    filters: { search: string; status: string };
    statuses: SelectOption[];
}

function statusClasses(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-800 ring-emerald-500/20';
        case 'inactive':
            return 'bg-slate-500/10 text-slate-700 ring-slate-500/15';
        default:
            return 'bg-dawn-navy/8 text-dawn-navy dark:text-dawn-foam ring-dawn-navy/15';
    }
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function ClassificationsIndex({
    classifications,
    filters = { search: '', status: '' },
    statuses = [],
}: ClassificationsIndexProps) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');

    const rows = classifications?.data ?? [];
    const activeOnPage = useMemo(() => rows.filter((row) => row.status === 'active').length, [rows]);
    const totalMembers = useMemo(
        () => rows.reduce((sum, row) => sum + (row.members_count ?? 0), 0),
        [rows],
    );

    const applyFilters: FormEventHandler = (e) => {
        e.preventDefault();
        router.get(
            route('classifications.index'),
            { search: search || undefined, status: status || undefined },
            { preserveState: true, replace: true },
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatus('');
        router.get(route('classifications.index'), {}, { preserveState: true, replace: true });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Classifications" />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <Layers className="size-6" />
                                </div>
                                <div>
                                    <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        Administration
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        Classifications
                                    </h1>
                                    <p className="mt-1 text-sm text-dawn-ink/65">
                                        Profession categories used when profiling members in the directory.
                                    </p>
                                </div>
                            </div>

                            <Can permission="classifications.create">
                                <Button
                                    asChild
                                    className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                >
                                    <Link
                                        href={route('classifications.create')}
                                        className="inline-flex items-center gap-2"
                                    >
                                        <Plus className="size-4" />
                                        Create classification
                                    </Link>
                                </Button>
                            </Can>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <div className="border-l-2 border-dawn-gold bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Total
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{classifications.total}</p>
                                <p className="text-xs text-dawn-ink/55">classifications</p>
                            </div>
                            <div className="border-l-2 border-dawn-blue bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Active
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{activeOnPage}</p>
                                <p className="text-xs text-dawn-ink/55">on this page</p>
                            </div>
                            <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <div className="flex items-center gap-1.5 text-dawn-ink/50">
                                    <Users className="size-3.5" />
                                    <p className="text-[11px] font-semibold tracking-[0.12em] uppercase">Members</p>
                                </div>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{totalMembers}</p>
                                <p className="text-xs text-dawn-ink/55">in current view</p>
                            </div>
                        </div>
                    </section>

                    <form
                        onSubmit={applyFilters}
                        className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-4 shadow-[0_12px_40px_rgba(11,31,58,0.05)] md:grid-cols-12 md:items-end"
                    >
                        <div className="grid gap-2 md:col-span-7">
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
                            <Select
                                value={status || 'all'}
                                onValueChange={(value) => setStatus(value === 'all' ? '' : value)}
                            >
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

                        <div className="flex gap-2 md:col-span-2">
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
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                            >
                                <Eraser className="size-4" />
                                Clear
                            </Button>
                        </div>
                    </form>

                    <section>
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <p className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                Catalogue
                                <span className="ml-2 text-dawn-ink/50">
                                    {classifications.from ?? 0}–{classifications.to ?? 0} of {classifications.total}
                                </span>
                            </p>
                        </div>

                        {rows.length === 0 ? (
                            <div className="border border-dashed border-dawn-navy/15 dark:border-white/15 bg-white/80 dark:bg-dawn-panel/90 px-6 py-16 text-center">
                                <div className="mx-auto flex size-12 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <Layers className="size-5" />
                                </div>
                                <p className="mt-4 text-xl font-semibold text-dawn-navy dark:text-dawn-foam">No classifications found</p>
                                <p className="mt-1 text-sm text-dawn-ink/55">
                                    Try clearing filters or create a new classification.
                                </p>
                            </div>
                        ) : (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                {rows.map((classification) => (
                                    <article
                                        key={classification.id}
                                        className="group flex flex-col border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] transition hover:border-dawn-blue/30 hover:shadow-[0_16px_48px_rgba(11,31,58,0.08)]"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-start gap-3">
                                                <div className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-sm font-semibold tracking-wide text-dawn-gold">
                                                    {initials(classification.name) || (
                                                        <Layers className="size-4" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Link
                                                        href={route('classifications.show', classification.id)}
                                                        className="block text-base font-semibold text-dawn-navy dark:text-dawn-foam transition group-hover:text-dawn-blue dark:hover:text-dawn-sky dark:group-hover:text-dawn-sky dark:text-dawn-foam dark:group-hover:text-dawn-sky"
                                                    >
                                                        {classification.name}
                                                    </Link>
                                                    <p className="mt-0.5 font-mono text-xs text-dawn-ink/50">
                                                        {classification.code}
                                                    </p>
                                                </div>
                                            </div>
                                            <span
                                                className={`inline-flex shrink-0 rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClasses(classification.status)}`}
                                            >
                                                {classification.status_label}
                                            </span>
                                        </div>

                                        <div className="mt-5 flex items-center gap-2 border-t border-dawn-navy/8 dark:border-white/10 pt-4 text-sm text-dawn-ink/65">
                                            <Users className="size-4 text-dawn-blue dark:text-dawn-sky" />
                                            <span className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                {classification.members_count ?? 0}
                                            </span>
                                            <span>members</span>
                                        </div>

                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                asChild
                                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                                            >
                                                <Link
                                                    href={route('classifications.show', classification.id)}
                                                    className="inline-flex items-center gap-1.5"
                                                >
                                                    <Eye className="size-3.5" />
                                                    View
                                                </Link>
                                            </Button>
                                            <Can permission="classifications.update">
                                                <Button
                                                    size="sm"
                                                    asChild
                                                    className="rounded-sm bg-dawn-gold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                                >
                                                    <Link
                                                        href={route('classifications.edit', classification.id)}
                                                        className="inline-flex items-center gap-1.5"
                                                    >
                                                        <Pencil className="size-3.5" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                            </Can>
                                            <Link
                                                href={route('classifications.show', classification.id)}
                                                className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-dawn-blue dark:text-dawn-sky opacity-0 transition group-hover:opacity-100"
                                            >
                                                Open
                                                <ArrowRight className="size-3.5" />
                                            </Link>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}

                        {classifications.last_page > 1 && (
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 px-5 py-3">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {classifications.current_page} of {classifications.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!classifications.prev_page_url}
                                        asChild={!!classifications.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {classifications.prev_page_url ? (
                                            <Link href={classifications.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!classifications.next_page_url}
                                        asChild={!!classifications.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {classifications.next_page_url ? (
                                            <Link href={classifications.next_page_url} preserveScroll preserveState>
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
