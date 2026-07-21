import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type OrganisationDetail } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeCheck,
    Briefcase,
    Building2,
    CalendarDays,
    CircleOff,
    Clock3,
    ExternalLink,
    Globe2,
    Mail,
    MapPin,
    MapPinned,
    Pencil,
    Phone,
    Trash2,
    type LucideIcon,
} from 'lucide-react';
import { type ReactNode } from 'react';

interface OrganisationsShowProps {
    organisation: OrganisationDetail;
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

    return new Date(value).toLocaleString();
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
}: {
    label: string;
    value: ReactNode;
    icon: LucideIcon;
}) {
    return (
        <div className="flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 py-3 last:border-b-0 last:pb-0 first:pt-0">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                <Icon className="size-3.5" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">{label}</p>
                <div className="mt-0.5 text-sm font-medium break-words text-dawn-navy dark:text-dawn-foam">{value}</div>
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

function locationLabel(organisation: OrganisationDetail): string {
    const parts = [organisation.city, organisation.country].filter(Boolean);

    return parts.length > 0 ? parts.join(', ') : 'No location set';
}

export default function OrganisationsShow({ organisation }: OrganisationsShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Organisations', href: route('organisations.index') },
        { title: organisation.name, href: route('organisations.show', organisation.id) },
    ];

    const handleDelete = () => {
        if (window.confirm(`Delete ${organisation.name}? This action cannot be undone.`)) {
            router.delete(route('organisations.destroy', organisation.id));
        }
    };

    const contactFilled = [
        organisation.website,
        organisation.email,
        organisation.phone,
        organisation.address,
        organisation.city,
        organisation.country,
    ].filter(Boolean).length;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={organisation.name} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-sm font-semibold tracking-wide text-dawn-gold">
                                    {initials(organisation.name) || <Building2 className="size-6" />}
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <Building2 className="size-3.5" />
                                        Organisation
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        {organisation.name}
                                    </h1>
                                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-dawn-ink/55">
                                        <MapPinned className="size-3.5 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                                        {locationLabel(organisation)}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusClasses(organisation.status)}`}
                                        >
                                            <StatusIcon status={organisation.status} />
                                            {organisation.status_label}
                                        </span>
                                        <span className="inline-flex items-center gap-1 rounded-sm bg-dawn-mist dark:bg-dawn-panel px-2 py-0.5 text-xs font-semibold text-dawn-navy dark:text-dawn-foam ring-1 ring-inset ring-dawn-navy/10">
                                            <Briefcase className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                            {organisation.employments_count ?? 0} employments
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                                >
                                    <Link
                                        href={route('organisations.index')}
                                        className="inline-flex items-center gap-2"
                                    >
                                        <ArrowLeft className="size-4" />
                                        Back
                                    </Link>
                                </Button>
                                <Can permission="organisations.update">
                                    <Button
                                        asChild
                                        className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                    >
                                        <Link
                                            href={route('organisations.edit', organisation.id)}
                                            className="inline-flex items-center gap-2"
                                        >
                                            <Pencil className="size-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                </Can>
                                <Can permission="organisations.delete">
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
                                label="Employments"
                                value={organisation.employments_count ?? 0}
                                hint="linked member records"
                                icon={Briefcase}
                                accent="border-dawn-gold"
                            />
                            <StatTile
                                label="Contact fields"
                                value={`${contactFilled}/6`}
                                hint="profile completeness"
                                icon={Mail}
                                accent="border-dawn-blue"
                            />
                            <StatTile
                                label="Updated"
                                value={formatDate(organisation.updated_at)}
                                hint="last change"
                                icon={Clock3}
                                accent="border-dawn-navy/20 dark:border-white/20"
                            />
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-12">
                        <section className="space-y-1 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-7">
                            <div className="mb-4 flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <Phone className="size-4" />
                                </div>
                                <div>
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Contact</h2>
                                    <p className="text-sm text-dawn-ink/55">How this organisation can be reached</p>
                                </div>
                            </div>

                            <DetailRow
                                label="Website"
                                icon={Globe2}
                                value={
                                    organisation.website ? (
                                        <a
                                            href={organisation.website}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 text-dawn-blue dark:text-dawn-sky hover:underline"
                                        >
                                            {organisation.website}
                                            <ExternalLink className="size-3.5 shrink-0" />
                                        </a>
                                    ) : (
                                        '—'
                                    )
                                }
                            />
                            <DetailRow label="Email" value={organisation.email || '—'} icon={Mail} />
                            <DetailRow label="Phone" value={organisation.phone || '—'} icon={Phone} />
                            <DetailRow label="Address" value={organisation.address || '—'} icon={MapPin} />
                            <DetailRow label="City" value={organisation.city || '—'} icon={Building2} />
                            <DetailRow label="Country" value={organisation.country || '—'} icon={MapPinned} />
                        </section>

                        <section className="space-y-5 xl:col-span-5">
                            <div className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6">
                                <div className="mb-4 flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                        <Briefcase className="size-4" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Employment</h2>
                                        <p className="text-sm text-dawn-ink/55">Directory links to this employer</p>
                                    </div>
                                </div>

                                <div className="border-l-2 border-dawn-gold bg-dawn-mist/40 dark:bg-white/5 px-4 py-4">
                                    <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        Linked employments
                                    </p>
                                    <p className="mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                        {organisation.employments_count ?? 0}
                                    </p>
                                    <p className="mt-1 text-sm text-dawn-ink/55">
                                        Member employment records referencing this organisation.
                                    </p>
                                </div>
                            </div>

                            <div className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6">
                                <div className="mb-4 flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                        <CalendarDays className="size-4" />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Record</h2>
                                        <p className="text-sm text-dawn-ink/55">Audit timestamps</p>
                                    </div>
                                </div>

                                <DetailRow
                                    label="Created"
                                    value={formatDate(organisation.created_at)}
                                    icon={CalendarDays}
                                />
                                <DetailRow
                                    label="Updated"
                                    value={formatDate(organisation.updated_at)}
                                    icon={Clock3}
                                />
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
