import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import CreateMemberLoginDialog from '@/pages/members/partials/CreateMemberLoginDialog';
import MemberStatusBadge from '@/pages/members/partials/MemberStatusBadge';
import {
    type BreadcrumbItem,
    type ClubOption,
    type DistrictOption,
    type Paginated,
    type SelectOption,
} from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, Download, Eraser, Filter, Pencil, Plus, Search, Upload, Users } from 'lucide-react';
import { FormEventHandler, useMemo, useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Members', href: route('members.index') }];

interface ClassificationOption {
    id: number;
    name: string;
    code: string | null;
}

interface MemberDirectoryItem {
    id: number;
    official_member_id?: string;
    first_name: string;
    last_name: string;
    full_name: string;
    member_type?: string;
    member_type_label?: string;
    status?: string;
    status_label?: string;
    club?: { id: number; name: string; code?: string | null } | null;
    is_directory_restricted?: boolean;
    has_login?: boolean;
    login_email?: string | null;
    user_id?: number | null;
}

interface MembersIndexProps {
    members: Paginated<MemberDirectoryItem>;
    filters: {
        q: string;
        district_id: number | string | null;
        club_id: number | string | null;
        member_type: string;
        status: string;
        classification_id: number | string | null;
        occupation: string;
        incomplete: boolean;
        include_archived: boolean;
        sort: string;
        direction: string;
        per_page: number | string;
    };
    memberTypes: SelectOption[];
    statuses: SelectOption[];
    classifications: ClassificationOption[];
    clubs: ClubOption[];
    districts: DistrictOption[];
}

const SORT_OPTIONS: SelectOption[] = [
    { value: 'name', label: 'Name' },
    { value: 'member_id', label: 'Member ID' },
    { value: 'member_since', label: 'Member since' },
    { value: 'created_at', label: 'Date created' },
];

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function MembersIndex({
    members,
    filters = {
        q: '',
        district_id: null,
        club_id: null,
        member_type: '',
        status: '',
        classification_id: null,
        occupation: '',
        incomplete: false,
        include_archived: false,
        sort: 'name',
        direction: 'asc',
        per_page: 15,
    },
    memberTypes = [],
    statuses = [],
    classifications = [],
    clubs = [],
    districts = [],
}: MembersIndexProps) {
    const [q, setQ] = useState(filters.q ?? '');
    const [districtId, setDistrictId] = useState(filters.district_id ? String(filters.district_id) : '');
    const [clubId, setClubId] = useState(filters.club_id ? String(filters.club_id) : '');
    const [memberType, setMemberType] = useState(filters.member_type ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [classificationId, setClassificationId] = useState(
        filters.classification_id ? String(filters.classification_id) : '',
    );
    const [occupation, setOccupation] = useState(filters.occupation ?? '');
    const [incomplete, setIncomplete] = useState(Boolean(filters.incomplete));
    const [includeArchived, setIncludeArchived] = useState(Boolean(filters.include_archived));
    const [sort, setSort] = useState(filters.sort ?? 'name');
    const [showAll, setShowAll] = useState(String(filters.per_page ?? '') === 'all');
    const [selectedIds, setSelectedIds] = useState<number[]>([]);

    const rows = members?.data ?? [];
    const activeOnPage = useMemo(() => rows.filter((member) => member.status === 'active').length, [rows]);
    const pageIds = useMemo(() => rows.map((member) => member.id), [rows]);
    const selectedOnPage = useMemo(
        () => pageIds.filter((id) => selectedIds.includes(id)),
        [pageIds, selectedIds],
    );
    const allPageSelected = pageIds.length > 0 && selectedOnPage.length === pageIds.length;
    const somePageSelected = selectedOnPage.length > 0 && !allPageSelected;

    const buildFilterParams = () => ({
        q: q || undefined,
        district_id: districtId || undefined,
        club_id: clubId || undefined,
        member_type: memberType || undefined,
        status: status || undefined,
        classification_id: classificationId || undefined,
        occupation: occupation || undefined,
        incomplete: incomplete || undefined,
        include_archived: includeArchived || undefined,
        sort: sort || undefined,
        per_page: showAll ? 'all' : undefined,
    });

    const applyFilters: FormEventHandler = (e) => {
        e.preventDefault();
        setSelectedIds([]);
        router.get(route('members.index'), buildFilterParams(), { preserveState: true, replace: true });
    };

    const clearFilters = () => {
        setQ('');
        setDistrictId('');
        setClubId('');
        setMemberType('');
        setStatus('');
        setClassificationId('');
        setOccupation('');
        setIncomplete(false);
        setIncludeArchived(false);
        setSort('name');
        setShowAll(false);
        setSelectedIds([]);
        router.get(route('members.index'), {}, { preserveState: true, replace: true });
    };

    const toggleShowAll = (checked: boolean) => {
        setShowAll(checked);
        setSelectedIds([]);
        router.get(
            route('members.index'),
            {
                ...buildFilterParams(),
                per_page: checked ? 'all' : undefined,
            },
            { preserveState: true, replace: true },
        );
    };

    const toggleMember = (id: number, checked: boolean) => {
        setSelectedIds((current) => {
            if (checked) {
                return current.includes(id) ? current : [...current, id];
            }

            return current.filter((selectedId) => selectedId !== id);
        });
    };

    const toggleSelectAllOnPage = (checked: boolean) => {
        setSelectedIds((current) => {
            if (checked) {
                return [...new Set([...current, ...pageIds])];
            }

            return current.filter((id) => !pageIds.includes(id));
        });
    };

    const exportSelectedHref =
        selectedIds.length > 0
            ? route('members.export', { ids: selectedIds })
            : route('members.export', buildFilterParams());

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Members">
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
                                Directory
                            </p>
                            <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-4xl">
                                Members
                            </h1>
                            <p className="mt-2 max-w-xl text-base text-dawn-ink/70">
                                Search, filter, and manage Rotary Harare Dawn membership records.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Can permission="members.import">
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                                >
                                    <Link href={route('member-imports.create')} className="inline-flex items-center gap-2">
                                        <Upload className="size-4" />
                                        Import
                                    </Link>
                                </Button>
                            </Can>
                            <Can permission="members.export">
                                <Button
                                    variant="outline"
                                    asChild
                                    className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/20 dark:text-dawn-foam dark:hover:bg-white/10"
                                >
                                    <a
                                        href={route('members.export', buildFilterParams())}
                                        className="inline-flex cursor-pointer items-center gap-2"
                                    >
                                        <Download className="size-4" />
                                        Export
                                    </a>
                                </Button>
                                {selectedIds.length > 0 && (
                                    <Button
                                        variant="outline"
                                        asChild
                                        className="cursor-pointer rounded-sm border-dawn-gold/50 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-dawn-gold/40 dark:text-dawn-foam dark:hover:bg-white/10"
                                    >
                                        <a href={exportSelectedHref} className="inline-flex cursor-pointer items-center gap-2">
                                            <Download className="size-4" />
                                            Export selected ({selectedIds.length})
                                        </a>
                                    </Button>
                                )}
                            </Can>
                            <Can permission="members.create">
                                <Button
                                    asChild
                                    className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                >
                                    <Link href={route('members.create')} className="inline-flex items-center gap-2">
                                        <Plus className="size-4" />
                                        Create member
                                    </Link>
                                </Button>
                            </Can>
                        </div>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-2">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Users className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Total</p>
                            </div>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{members.total}</p>
                            <p className="text-sm text-dawn-ink/55">members in directory</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">On this page</p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{activeOnPage}</p>
                            <p className="text-sm text-dawn-ink/55">active status</p>
                        </div>
                    </section>

                    <form
                        onSubmit={applyFilters}
                        className="grid gap-4 border border-dawn-navy/10 dark:border-white/10 bg-white/80 dark:bg-dawn-panel/90 p-4 shadow-[0_12px_40px_rgba(11,31,58,0.04)] backdrop-blur-sm md:grid-cols-12 md:items-end"
                    >
                        <div className="grid gap-2 md:col-span-4">
                            <Label htmlFor="q" className="text-dawn-ink/70">
                                Search
                            </Label>
                            <div className="relative">
                                <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-dawn-blue dark:text-dawn-sky/60" />
                                <Input
                                    id="q"
                                    value={q}
                                    onChange={(e) => setQ(e.target.value)}
                                    placeholder="Name, ID, email, or phone"
                                    className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel pl-9 focus-visible:ring-dawn-blue"
                                />
                            </div>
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

                        <div className="grid gap-2 md:col-span-2">
                            <Label htmlFor="member_type" className="text-dawn-ink/70">
                                Type
                            </Label>
                            <Select
                                value={memberType || 'all'}
                                onValueChange={(value) => setMemberType(value === 'all' ? '' : value)}
                            >
                                <SelectTrigger id="member_type" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                    <SelectValue placeholder="All types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All types</SelectItem>
                                    {memberTypes.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2 md:col-span-2">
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

                        <div className="grid gap-2 md:col-span-2">
                            <Label htmlFor="classification_id" className="text-dawn-ink/70">
                                Classification
                            </Label>
                            <Select
                                value={classificationId || 'all'}
                                onValueChange={(value) => setClassificationId(value === 'all' ? '' : value)}
                            >
                                <SelectTrigger id="classification_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                    <SelectValue placeholder="All classifications" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All classifications</SelectItem>
                                    {classifications.map((classification) => (
                                        <SelectItem key={classification.id} value={String(classification.id)}>
                                            {classification.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="grid gap-2 md:col-span-2">
                            <Label htmlFor="occupation" className="text-dawn-ink/70">
                                Occupation
                            </Label>
                            <Input
                                id="occupation"
                                value={occupation}
                                onChange={(e) => setOccupation(e.target.value)}
                                placeholder="Filter by occupation"
                                className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel focus-visible:ring-dawn-blue"
                            />
                        </div>

                        <div className="grid gap-2 md:col-span-2">
                            <Label htmlFor="sort" className="text-dawn-ink/70">
                                Sort by
                            </Label>
                            <Select value={sort} onValueChange={setSort}>
                                <SelectTrigger id="sort" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {SORT_OPTIONS.map((option) => (
                                        <SelectItem key={option.value} value={option.value}>
                                            {option.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex flex-col gap-3 md:col-span-4 md:justify-end">
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-dawn-ink/80">
                                <Checkbox
                                    checked={incomplete}
                                    onCheckedChange={(checked) => setIncomplete(checked === true)}
                                    className="border-dawn-navy/30 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue dark:border-white/25"
                                />
                                Incomplete profiles only
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-dawn-ink/80">
                                <Checkbox
                                    checked={includeArchived}
                                    onCheckedChange={(checked) => setIncludeArchived(checked === true)}
                                    className="border-dawn-navy/30 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue dark:border-white/25"
                                />
                                Include archived
                            </label>
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-dawn-ink/80">
                                <Checkbox
                                    checked={showAll}
                                    onCheckedChange={(checked) => toggleShowAll(checked === true)}
                                    className="border-dawn-navy/30 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue dark:border-white/25"
                                />
                                Show all (no pagination)
                            </label>
                        </div>

                        <div className="flex gap-2 md:col-span-12">
                            <Button
                                type="submit"
                                className="rounded-sm bg-dawn-navy text-white hover:bg-dawn-blue md:flex-none"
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

                    <section className="overflow-hidden border border-dawn-navy/10 bg-white/90 shadow-[0_16px_48px_rgba(11,31,58,0.06)] dark:border-white/10 dark:bg-dawn-panel/95">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-dawn-navy/8 bg-dawn-mist/50 px-4 py-3 sm:px-5 dark:border-white/10 dark:bg-white/5">
                            <p className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                Directory
                                <span className="ml-2 text-dawn-ink/50">
                                    {showAll
                                        ? `${members.total} members`
                                        : `${members.from ?? 0}–${members.to ?? 0} of ${members.total}`}
                                </span>
                            </p>
                            {selectedIds.length > 0 && (
                                <p className="text-sm text-dawn-blue dark:text-dawn-sky">
                                    {selectedIds.length} selected
                                    <button
                                        type="button"
                                        onClick={() => setSelectedIds([])}
                                        className="ml-2 cursor-pointer underline-offset-2 hover:underline"
                                    >
                                        Clear
                                    </button>
                                </p>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[920px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase dark:border-white/10">
                                        <th className="w-12 px-4 py-3">
                                            <Checkbox
                                                checked={allPageSelected ? true : somePageSelected ? 'indeterminate' : false}
                                                onCheckedChange={(checked) => toggleSelectAllOnPage(checked === true)}
                                                aria-label="Select all on this page"
                                                className="border-dawn-navy/30 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue dark:border-white/25"
                                            />
                                        </th>
                                        <th className="px-5 py-3 font-semibold">Member</th>
                                        <th className="px-5 py-3 font-semibold">Official ID</th>
                                        <th className="px-5 py-3 font-semibold">Club</th>
                                        <th className="px-5 py-3 font-semibold">Type</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                        <th className="px-5 py-3 text-right font-semibold">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} className="px-5 py-16 text-center">
                                                <p className="font-display text-xl text-dawn-navy dark:text-dawn-foam">No members found</p>
                                                <p className="mt-1 text-dawn-ink/55">
                                                    Try clearing filters or create a new member.
                                                </p>
                                            </td>
                                        </tr>
                                    ) : (
                                        rows.map((member) => (
                                            <tr
                                                key={member.id}
                                                className="group border-b border-dawn-navy/6 transition-colors last:border-b-0 hover:bg-dawn-mist/60 dark:border-white/5 dark:hover:bg-white/5"
                                            >
                                                <td className="px-4 py-4">
                                                    <Checkbox
                                                        checked={selectedIds.includes(member.id)}
                                                        onCheckedChange={(checked) =>
                                                            toggleMember(member.id, checked === true)
                                                        }
                                                        aria-label={`Select ${member.full_name}`}
                                                        className="border-dawn-navy/30 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue dark:border-white/25"
                                                    />
                                                </td>
                                                <td className="px-5 py-4">
                                                    <Link
                                                        href={route('members.show', member.id)}
                                                        className="flex items-center gap-3 rounded-sm outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-dawn-blue"
                                                    >
                                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-sm bg-dawn-navy text-xs font-semibold tracking-wide text-white">
                                                            {initials(member.full_name)}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-dawn-navy group-hover:text-dawn-blue group-hover:underline dark:text-dawn-foam dark:group-hover:text-dawn-sky">
                                                                {member.full_name}
                                                            </p>
                                                            {member.is_directory_restricted && (
                                                                <p className="text-xs text-dawn-ink/45">Limited directory view</p>
                                                            )}
                                                        </div>
                                                    </Link>
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">
                                                    {member.official_member_id ?? '—'}
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">{member.club?.name ?? '—'}</td>
                                                <td className="px-5 py-4 text-dawn-ink/70">
                                                    {member.member_type_label ?? member.member_type ?? '—'}
                                                </td>
                                                <td className="px-5 py-4">
                                                    {member.status ? (
                                                        <MemberStatusBadge
                                                            status={member.status}
                                                            label={member.status_label}
                                                        />
                                                    ) : (
                                                        '—'
                                                    )}
                                                </td>
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2 opacity-90 transition group-hover:opacity-100">
                                                        <Button
                                                            size="sm"
                                                            asChild
                                                            className="rounded-sm bg-dawn-blue text-white hover:bg-dawn-navy"
                                                        >
                                                            <Link
                                                                href={route('members.show', member.id)}
                                                                className="inline-flex items-center gap-1.5"
                                                            >
                                                                View
                                                                <ArrowRight className="size-3.5" />
                                                            </Link>
                                                        </Button>
                                                        <Can permission="members.update">
                                                            <Button
                                                                size="sm"
                                                                asChild
                                                                className="rounded-sm bg-dawn-gold text-dawn-navy hover:bg-[#ffc14d] dark:text-dawn-navy"
                                                            >
                                                                <Link
                                                                    href={route('members.edit', member.id)}
                                                                    className="inline-flex items-center gap-1.5"
                                                                >
                                                                    <Pencil className="size-3.5" />
                                                                    Edit
                                                                </Link>
                                                            </Button>
                                                        </Can>
                                                        <Can role="super-admin">
                                                            {member.has_login ? (
                                                                <span className="inline-flex items-center rounded-sm border border-dawn-navy/15 px-2 py-1 text-xs font-medium text-dawn-ink/55 dark:border-white/15 dark:text-dawn-foam/55">
                                                                    Has login
                                                                </span>
                                                            ) : (
                                                                <CreateMemberLoginDialog member={member} />
                                                            )}
                                                        </Can>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {!showAll && members.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dawn-navy/8 bg-dawn-mist/40 px-5 py-3 dark:border-white/10 dark:bg-white/5">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {members.current_page} of {members.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!members.prev_page_url}
                                        asChild={!!members.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {members.prev_page_url ? (
                                            <Link href={members.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!members.next_page_url}
                                        asChild={!!members.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {members.next_page_url ? (
                                            <Link href={members.next_page_url} preserveScroll preserveState>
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
