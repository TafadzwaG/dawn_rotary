import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ClubDetail, type ClubMemberPreview } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    BadgeCheck,
    Building2,
    CalendarDays,
    CircleOff,
    Clock3,
    Hash,
    Layers,
    Mail,
    MapPin,
    MapPinned,
    Pencil,
    Phone,
    Trash2,
    UserRound,
    Users,
    type LucideIcon,
} from 'lucide-react';
import moment from 'moment';
import { type ReactNode } from 'react';

interface ClubsShowProps {
    club: ClubDetail;
    members: ClubMemberPreview[];
    visible_members_count: number;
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

function memberStatusClasses(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-800 ring-emerald-500/20';
        case 'inactive':
        case 'archived':
            return 'bg-slate-500/10 text-slate-700 ring-slate-500/15';
        default:
            return 'bg-amber-500/12 text-amber-800 ring-amber-500/20';
    }
}

function StatusIcon({ status }: { status: string }) {
    if (status === 'active') {
        return <BadgeCheck className="size-3.5" />;
    }

    return <CircleOff className="size-3.5" />;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return moment(value).format('MMM D, YYYY [at] h:mm A');
}

function formatRelative(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return moment(value).fromNow();
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function DetailRow({
    label,
    value,
    icon: Icon,
    mono = false,
}: {
    label: string;
    value: ReactNode;
    icon: LucideIcon;
    mono?: boolean;
}) {
    return (
        <div className="flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 py-3 last:border-b-0 last:pb-0 first:pt-0">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                <Icon className="size-3.5" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">{label}</p>
                <div
                    className={`mt-0.5 text-sm font-medium break-words text-dawn-navy dark:text-dawn-foam ${mono ? 'font-mono' : ''}`}
                >
                    {value}
                </div>
            </div>
        </div>
    );
}

function StatTile({
    label,
    value,
    hint,
    icon: Icon,
    accent,
}: {
    label: string;
    value: string | number;
    hint: string;
    icon: LucideIcon;
    accent: string;
}) {
    return (
        <div className={`border-l-2 ${accent} bg-dawn-mist/40 dark:bg-white/5 px-4 py-3`}>
            <div className="flex items-center gap-2">
                <div className="flex size-7 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                    <Icon className="size-3.5" />
                </div>
                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">{label}</p>
            </div>
            <p className="mt-2 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{value}</p>
            <p className="text-xs text-dawn-ink/55">{hint}</p>
        </div>
    );
}

function locationLabel(club: ClubDetail): string {
    const parts = [club.city, club.country].filter(Boolean);

    return parts.length > 0 ? parts.join(', ') : 'No location set';
}

export default function ClubsShow({
    club,
    members = [],
    visible_members_count = 0,
}: ClubsShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Clubs', href: route('clubs.index') },
        { title: club.name, href: route('clubs.show', club.id) },
    ];

    const handleDelete = () => {
        if (window.confirm(`Delete ${club.name}? This action cannot be undone.`)) {
            router.delete(route('clubs.destroy', club.id));
        }
    };

    const contactFilled = [club.email, club.phone, club.address, club.city, club.country].filter(Boolean).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={club.name} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-sm font-semibold tracking-wide text-dawn-gold">
                                    {initials(club.name) || <Building2 className="size-6" />}
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <Building2 className="size-3.5" />
                                        Club
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        {club.name}
                                    </h1>
                                    <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm text-dawn-ink/55">
                                        <Hash className="size-3.5 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                                        {club.code}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClasses(club.status)}`}
                                        >
                                            <StatusIcon status={club.status} />
                                            {club.status_label}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-sm bg-dawn-mist dark:bg-dawn-panel px-2 py-0.5 text-xs font-semibold text-dawn-navy dark:text-dawn-foam ring-1 ring-inset ring-dawn-navy/10">
                                            <Users className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                            {club.members_count ?? 0} members
                                        </span>
                                        {club.district && (
                                            <span className="inline-flex items-center gap-1 rounded-sm bg-dawn-mist dark:bg-dawn-panel px-2 py-0.5 text-xs font-semibold text-dawn-navy dark:text-dawn-foam ring-1 ring-inset ring-dawn-navy/10">
                                                <MapPinned className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                                {club.district.name}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                                >
                                    <Link href={route('clubs.index')} className="inline-flex items-center gap-2">
                                        <ArrowLeft className="size-4" />
                                        Back
                                    </Link>
                                </Button>
                                <Can permission="clubs.update">
                                    <Button
                                        asChild
                                        className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                    >
                                        <Link
                                            href={route('clubs.edit', club.id)}
                                            className="inline-flex items-center gap-2"
                                        >
                                            <Pencil className="size-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                </Can>
                                <Can permission="clubs.delete">
                                    <Button
                                        variant="outline"
                                        onClick={handleDelete}
                                        className="rounded-sm border-rose-200 text-rose-700 hover:bg-rose-50"
                                    >
                                        <Trash2 className="size-4" />
                                        Delete
                                    </Button>
                                </Can>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <StatTile
                                label="Members"
                                value={club.members_count ?? 0}
                                hint={`${visible_members_count} in your scope`}
                                icon={Users}
                                accent="border-dawn-gold"
                            />
                            <StatTile
                                label="Contact fields"
                                value={`${contactFilled}/5`}
                                hint="profile completeness"
                                icon={Mail}
                                accent="border-dawn-blue"
                            />
                            <StatTile
                                label="Updated"
                                value={formatRelative(club.updated_at)}
                                hint={formatDate(club.updated_at)}
                                icon={Clock3}
                                accent="border-dawn-navy/20 dark:border-white/20"
                            />
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-12">
                        <section className="space-y-1 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-5">
                            <div className="mb-4 flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <Phone className="size-4" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Contact & organisation</h2>
                                    <p className="text-sm text-dawn-ink/55">Reach details and district placement</p>
                                </div>
                            </div>

                            <DetailRow
                                label="Email"
                                icon={Mail}
                                value={
                                    club.email ? (
                                        <a href={`mailto:${club.email}`} className="text-dawn-blue dark:text-dawn-sky hover:underline">
                                            {club.email}
                                        </a>
                                    ) : (
                                        '—'
                                    )
                                }
                            />
                            <DetailRow label="Phone" value={club.phone || '—'} icon={Phone} />
                            <DetailRow label="Address" value={club.address || '—'} icon={MapPin} />
                            <DetailRow label="Location" value={locationLabel(club)} icon={MapPinned} />
                            <DetailRow
                                label="District"
                                icon={Building2}
                                value={
                                    club.district ? (
                                        <Can
                                            permission="districts.view-any"
                                            fallback={
                                                <span>
                                                    {club.district.name}
                                                    {club.district.code ? (
                                                        <span className="mt-0.5 block font-mono text-xs text-dawn-ink/50">
                                                            {club.district.code}
                                                        </span>
                                                    ) : null}
                                                </span>
                                            }
                                        >
                                            <Link
                                                href={route('districts.show', club.district.id)}
                                                className="text-dawn-blue dark:text-dawn-sky hover:underline"
                                            >
                                                {club.district.name}
                                                {club.district.code ? (
                                                    <span className="mt-0.5 block font-mono text-xs text-dawn-ink/50">
                                                        {club.district.code}
                                                    </span>
                                                ) : null}
                                            </Link>
                                        </Can>
                                    ) : (
                                        '—'
                                    )
                                }
                            />
                            <DetailRow
                                label="Created"
                                value={
                                    <span>
                                        {formatDate(club.created_at)}
                                        <span className="mt-0.5 block text-xs font-normal text-dawn-ink/50">
                                            {formatRelative(club.created_at)}
                                        </span>
                                    </span>
                                }
                                icon={CalendarDays}
                            />
                            <DetailRow
                                label="Updated"
                                value={
                                    <span>
                                        {formatDate(club.updated_at)}
                                        <span className="mt-0.5 block text-xs font-normal text-dawn-ink/50">
                                            {formatRelative(club.updated_at)}
                                        </span>
                                    </span>
                                }
                                icon={Clock3}
                            />
                        </section>

                        <section className="space-y-5 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-7">
                            <div className="flex flex-col gap-3 border-b border-dawn-navy/8 dark:border-white/10 pb-3 sm:flex-row sm:items-end sm:justify-between">
                                <div className="flex items-start gap-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                        <UserRound className="size-4" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Club members</h2>
                                        <p className="text-sm text-dawn-ink/55">
                                            Showing {members.length} of {visible_members_count} in your scope
                                        </p>
                                    </div>
                                </div>
                                <Can permission="members.view-any">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        asChild
                                        className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                                    >
                                        <Link
                                            href={route('members.index', { club_id: club.id })}
                                            className="inline-flex items-center gap-1.5"
                                        >
                                            <Users className="size-3.5" />
                                            View all in directory
                                            <ArrowRight className="size-3.5" />
                                        </Link>
                                    </Button>
                                </Can>
                            </div>

                            {members.length === 0 ? (
                                <div className="border border-dashed border-dawn-navy/15 dark:border-white/15 bg-dawn-mist/30 dark:bg-white/5 px-4 py-12 text-center">
                                    <div className="mx-auto flex size-12 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                        <Users className="size-5" />
                                    </div>
                                    <p className="mt-3 text-sm font-medium text-dawn-navy dark:text-dawn-foam">No members in your scope</p>
                                    <p className="mt-1 text-sm text-dawn-ink/55">
                                        Members belonging to this club will appear here.
                                    </p>
                                </div>
                            ) : (
                                <div className="divide-y divide-dawn-navy/8 border border-dawn-navy/10 dark:border-white/10">
                                    {members.map((member) => (
                                        <div
                                            key={member.id}
                                            className="flex flex-col gap-3 bg-white dark:bg-dawn-panel px-4 py-3 transition hover:bg-dawn-mist/40 dark:hover:bg-white/5 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-xs font-semibold tracking-wide text-dawn-gold">
                                                    {initials(member.full_name) || (
                                                        <UserRound className="size-4" />
                                                    )}
                                                </div>
                                                <div className="min-w-0">
                                                    <Can
                                                        permission="members.view-any"
                                                        fallback={
                                                            <p className="truncate font-medium text-dawn-navy dark:text-dawn-foam">
                                                                {member.full_name}
                                                            </p>
                                                        }
                                                    >
                                                        <Link
                                                            href={route('members.show', member.id)}
                                                            className="truncate font-medium text-dawn-navy dark:text-dawn-foam hover:text-dawn-blue dark:hover:text-dawn-sky"
                                                        >
                                                            {member.full_name}
                                                        </Link>
                                                    </Can>
                                                    <p className="mt-0.5 flex items-center gap-1 text-xs text-dawn-ink/55">
                                                        <Layers className="size-3 text-dawn-blue dark:text-dawn-sky" />
                                                        {member.classification?.name ?? 'No classification'}
                                                    </p>
                                                </div>
                                            </div>
                                            <span
                                                className={`inline-flex w-fit items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${memberStatusClasses(member.status)}`}
                                            >
                                                <StatusIcon status={member.status} />
                                                {member.status_label}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
