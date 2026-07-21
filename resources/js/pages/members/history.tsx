import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import MemberStatusBadge from '@/pages/members/partials/MemberStatusBadge';
import { type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRightLeft,
    Building2,
    CalendarDays,
    CircleDot,
    History,
    IdCard,
    NotebookPen,
    RefreshCw,
    ScrollText,
    UserRound,
    type LucideIcon,
} from 'lucide-react';
import { useMemo } from 'react';

interface HistoryEntry {
    id: number;
    change_type?: string;
    change_type_label?: string;
    status?: string;
    status_label?: string;
    previous_status?: string;
    previous_status_label?: string;
    member_type?: string;
    member_type_label?: string;
    previous_member_type?: string;
    previous_member_type_label?: string;
    effective_date?: string | null;
    reason?: string | null;
    notes?: string | null;
    club?: { id: number; name: string } | null;
    previous_club?: { id: number; name: string } | null;
    changed_by?: { id: number; name: string } | null;
    created_at?: string | null;
}

interface MembersHistoryProps {
    member: {
        id: number;
        full_name: string;
        official_member_id?: string | null;
    };
    history: Paginated<HistoryEntry>;
}

function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    });
}

function changeIcon(changeType?: string): LucideIcon {
    switch (changeType) {
        case 'joined':
            return CircleDot;
        case 'transferred':
            return ArrowRightLeft;
        case 'status_changed':
        case 'archived':
        case 'restored':
        case 'resigned':
        case 'deceased':
            return RefreshCw;
        case 'member_type_changed':
            return UserRound;
        default:
            return ScrollText;
    }
}

function changeTone(changeType?: string): string {
    switch (changeType) {
        case 'joined':
        case 'restored':
            return 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/20';
        case 'transferred':
            return 'bg-dawn-blue/10 text-dawn-blue dark:text-dawn-sky ring-dawn-blue/20';
        case 'archived':
        case 'resigned':
        case 'deceased':
            return 'bg-rose-500/12 text-rose-700 ring-rose-500/20';
        case 'status_changed':
        case 'member_type_changed':
            return 'bg-amber-500/12 text-amber-800 ring-amber-500/20';
        default:
            return 'bg-dawn-mist dark:bg-dawn-panel text-dawn-navy dark:text-dawn-foam ring-dawn-navy/10';
    }
}

export default function MembersHistory({ member, history }: MembersHistoryProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: member.full_name, href: route('members.show', member.id) },
        { title: 'History', href: route('members.history', member.id) },
    ];

    const entries = history.data ?? [];

    const summary = useMemo(() => {
        const counts = new Map<string, number>();

        for (const entry of entries) {
            const key = entry.change_type ?? 'other';
            counts.set(key, (counts.get(key) ?? 0) + 1);
        }

        return {
            total: history.total ?? entries.length,
            joined: counts.get('joined') ?? 0,
            transfers: counts.get('transferred') ?? 0,
            statusChanges:
                (counts.get('status_changed') ?? 0) +
                (counts.get('archived') ?? 0) +
                (counts.get('restored') ?? 0) +
                (counts.get('resigned') ?? 0) +
                (counts.get('deceased') ?? 0),
        };
    }, [entries, history.total]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`History — ${member.full_name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <History className="size-6" />
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <ScrollText className="size-3.5" />
                                        Membership history
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        {member.full_name}
                                    </h1>
                                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-dawn-ink/65">
                                        <IdCard className="size-3.5" />
                                        {member.official_member_id ?? 'No member ID'}
                                    </p>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                            >
                                <Link href={route('members.show', member.id)} className="inline-flex items-center gap-2">
                                    <ArrowLeft className="size-4" />
                                    Back to profile
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <div className="border-l-2 border-dawn-gold bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Total events
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{summary.total}</p>
                            </div>
                            <div className="border-l-2 border-emerald-500 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Joined records
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{summary.joined}</p>
                            </div>
                            <div className="border-l-2 border-dawn-blue bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Transfers
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{summary.transfers}</p>
                            </div>
                            <div className="border-l-2 border-amber-500 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Status changes
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{summary.statusChanges}</p>
                            </div>
                        </div>
                    </section>

                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7">
                        <div className="mb-5 flex items-center gap-2 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                            <History className="size-4 text-dawn-gold" />
                            <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Timeline</h2>
                            <span className="rounded-sm bg-dawn-blue px-2 py-0.5 text-xs font-semibold text-white">
                                {entries.length}
                            </span>
                        </div>

                        {entries.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                                <div className="flex size-14 items-center justify-center rounded-sm bg-dawn-mist dark:bg-dawn-panel text-dawn-blue dark:text-dawn-sky">
                                    <History className="size-6" />
                                </div>
                                <p className="mt-4 font-semibold text-dawn-navy dark:text-dawn-foam">No membership history yet</p>
                                <p className="mt-1 max-w-sm text-sm text-dawn-ink/55">
                                    Joins, transfers, status changes and type updates will appear here as they happen.
                                </p>
                            </div>
                        ) : (
                            <ol className="relative space-y-4 before:absolute before:top-3 before:bottom-3 before:left-5 before:w-px before:bg-dawn-navy/15">
                                {entries.map((entry) => {
                                    const Icon = changeIcon(entry.change_type);

                                    return (
                                        <li key={entry.id} className="relative pl-14">
                                            <span className="absolute top-3 left-0 flex size-10 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold shadow-sm">
                                                <Icon className="size-4" />
                                            </span>

                                            <article className="border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/20 p-4 transition hover:border-dawn-blue/25 hover:bg-dawn-mist/40 dark:hover:bg-white/5">
                                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                                    <div className="space-y-2">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span
                                                                className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${changeTone(entry.change_type)}`}
                                                            >
                                                                {entry.change_type_label ?? entry.change_type ?? 'Change'}
                                                            </span>
                                                            <span className="inline-flex items-center gap-1 text-sm text-dawn-ink/55">
                                                                <CalendarDays className="size-3.5" />
                                                                {formatDate(entry.effective_date ?? entry.created_at)}
                                                            </span>
                                                        </div>

                                                        {(entry.status || entry.previous_status) && (
                                                            <div className="flex flex-wrap items-center gap-2 text-sm">
                                                                {entry.previous_status && (
                                                                    <MemberStatusBadge
                                                                        status={entry.previous_status}
                                                                        label={entry.previous_status_label}
                                                                    />
                                                                )}
                                                                {entry.previous_status && entry.status && (
                                                                    <span className="text-dawn-ink/40">→</span>
                                                                )}
                                                                {entry.status && (
                                                                    <MemberStatusBadge
                                                                        status={entry.status}
                                                                        label={entry.status_label}
                                                                    />
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>

                                                    {entry.changed_by && (
                                                        <p className="inline-flex items-center gap-1.5 text-xs text-dawn-ink/50">
                                                            <UserRound className="size-3.5" />
                                                            {entry.changed_by.name}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="mt-3 grid gap-2 text-sm text-dawn-ink/70 sm:grid-cols-2">
                                                    {(entry.previous_club || entry.club) && (
                                                        <p className="inline-flex items-start gap-1.5">
                                                            <Building2 className="mt-0.5 size-3.5 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                                                            <span>
                                                                {entry.previous_club?.name && (
                                                                    <>
                                                                        <span className="text-dawn-ink/50">
                                                                            {entry.previous_club.name}
                                                                        </span>
                                                                        <span className="mx-1 text-dawn-ink/35">→</span>
                                                                    </>
                                                                )}
                                                                <span className="font-medium text-dawn-navy dark:text-dawn-foam">
                                                                    {entry.club?.name ?? '—'}
                                                                </span>
                                                            </span>
                                                        </p>
                                                    )}

                                                    {(entry.previous_member_type_label || entry.member_type_label) && (
                                                        <p className="inline-flex items-start gap-1.5">
                                                            <UserRound className="mt-0.5 size-3.5 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                                                            <span>
                                                                {entry.previous_member_type_label && (
                                                                    <>
                                                                        <span className="text-dawn-ink/50">
                                                                            {entry.previous_member_type_label}
                                                                        </span>
                                                                        <span className="mx-1 text-dawn-ink/35">→</span>
                                                                    </>
                                                                )}
                                                                <span className="font-medium text-dawn-navy dark:text-dawn-foam">
                                                                    {entry.member_type_label ?? '—'}
                                                                </span>
                                                            </span>
                                                        </p>
                                                    )}
                                                </div>

                                                {(entry.reason || entry.notes) && (
                                                    <div className="mt-3 space-y-1.5 border-t border-dawn-navy/8 dark:border-white/10 pt-3">
                                                        {entry.reason && (
                                                            <p className="inline-flex items-start gap-1.5 text-sm text-dawn-ink/70">
                                                                <NotebookPen className="mt-0.5 size-3.5 shrink-0 text-dawn-gold" />
                                                                <span>
                                                                    <span className="font-medium text-dawn-navy dark:text-dawn-foam">
                                                                        Reason:{' '}
                                                                    </span>
                                                                    {entry.reason}
                                                                </span>
                                                            </p>
                                                        )}
                                                        {entry.notes && (
                                                            <p className="pl-5 text-sm text-dawn-ink/55">{entry.notes}</p>
                                                        )}
                                                    </div>
                                                )}
                                            </article>
                                        </li>
                                    );
                                })}
                            </ol>
                        )}

                        {history.last_page > 1 && (
                            <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {history.current_page} of {history.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!history.prev_page_url}
                                        asChild={!!history.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {history.prev_page_url ? (
                                            <Link href={history.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!history.next_page_url}
                                        asChild={!!history.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {history.next_page_url ? (
                                            <Link href={history.next_page_url} preserveScroll preserveState>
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
