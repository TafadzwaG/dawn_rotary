import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Cake, ChartColumnIncreasing, HeartHandshake, Sparkles, UserRound } from 'lucide-react';
import type { ReactNode } from 'react';
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Dashboard', href: '/dashboard' }];

const CHART_COLORS = ['#1D4F91', '#F7A81B', '#0B1F3A', '#4C8BD9', '#C47B16', '#6B7C93', '#2F6B4F', '#9B4B6C'];

interface DashboardStats {
    total_members: number;
    active_members: number;
    honorary_members: number;
    archived_members: number;
    new_this_month: number;
    without_email: number;
    without_photo: number;
    incomplete_profiles: number;
    completeness_score: number;
    with_email: number;
    with_phone: number;
    with_classification: number;
}

interface NamedValue {
    name: string;
    value: number;
}

interface JoinYearPoint {
    year: string;
    members: number;
}

interface MonthPoint {
    month: string;
    members: number;
}

interface CompletenessPoint {
    name: string;
    complete: number;
    missing: number;
}

interface Insight {
    title: string;
    detail: string;
    tone: string;
}

interface Observance {
    id: number;
    full_name: string;
    month: number;
    day: number;
}

interface RecentMember {
    id: number;
    full_name: string;
    member_since: string | null;
    member_type: string | null;
    club_name: string | null;
}

interface DashboardProps {
    stats: DashboardStats;
    charts: {
        byStatus: NamedValue[];
        byType: NamedValue[];
        byClassification: NamedValue[];
        byJoinYear: JoinYearPoint[];
        birthdaysByMonth: MonthPoint[];
        profileCompleteness: CompletenessPoint[];
    };
    insights: Insight[];
    upcomingBirthdays: Observance[];
    upcomingAnniversaries: Observance[];
    recentMembers: RecentMember[];
    canViewMembers?: boolean;
}

function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
    return (
        <div className="border-l-2 border-dawn-gold bg-white/85 px-4 py-3 shadow-[0_12px_40px_rgba(11,31,58,0.05)] dark:bg-dawn-panel/90">
            <p className="text-[11px] font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">{label}</p>
            <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{value}</p>
            {hint ? <p className="mt-1 text-xs text-dawn-ink/50">{hint}</p> : null}
        </div>
    );
}

function Panel({
    title,
    icon,
    children,
    className = '',
}: {
    title: string;
    icon: ReactNode;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 ${className}`}>
            <div className="mb-4 flex items-center gap-2 text-dawn-navy dark:text-dawn-foam">
                {icon}
                <h2 className="text-base font-semibold">{title}</h2>
            </div>
            {children}
        </section>
    );
}

function toneClasses(tone: string): string {
    switch (tone) {
        case 'positive':
            return 'border-emerald-500/25 bg-emerald-50/70 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200';
        case 'warning':
            return 'border-amber-500/25 bg-amber-50/70 text-amber-900 dark:bg-amber-500/10 dark:text-amber-200';
        default:
            return 'border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 text-dawn-navy dark:text-dawn-foam';
    }
}

function formatDayMonth(day: number, month: number): string {
    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
}

export default function Dashboard({
    stats,
    charts,
    insights = [],
    upcomingBirthdays = [],
    upcomingAnniversaries = [],
    recentMembers = [],
    canViewMembers = false,
}: DashboardProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Club directory
                            </p>
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                Membership analytics
                            </h1>
                            <p className="mt-1 text-sm text-dawn-ink/65">
                                Live overview of Harare Dawn membership strength, growth and data quality.
                            </p>
                        </div>
                        {canViewMembers && (
                            <Link
                                href={route('members.index')}
                                className="inline-flex items-center gap-2 rounded-sm bg-dawn-gold px-4 py-2 text-sm font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <UserRound className="size-4" />
                                View members
                            </Link>
                        )}
                    </section>

                    <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard label="Total members" value={stats.total_members} hint="In your access scope" />
                        <StatCard label="Active" value={stats.active_members} />
                        <StatCard
                            label="Directory health"
                            value={stats.completeness_score}
                            hint="% profile completeness"
                        />
                        <StatCard label="Incomplete profiles" value={stats.incomplete_profiles} />
                        <StatCard label="With email" value={stats.with_email} />
                        <StatCard label="With phone" value={stats.with_phone} />
                        <StatCard label="Classified" value={stats.with_classification} />
                        <StatCard label="Archived" value={stats.archived_members} />
                    </section>

                    <section className="grid gap-3 lg:grid-cols-3">
                        {insights.map((insight) => (
                            <div
                                key={insight.title}
                                className={`border px-4 py-3 ${toneClasses(insight.tone)}`}
                            >
                                <div className="mb-1 flex items-center gap-2">
                                    <Sparkles className="size-3.5 opacity-70" />
                                    <p className="text-sm font-semibold">{insight.title}</p>
                                </div>
                                <p className="text-sm opacity-80">{insight.detail}</p>
                            </div>
                        ))}
                    </section>

                    <section className="grid gap-6 xl:grid-cols-12">
                        <Panel
                            title="Members by status"
                            icon={<ChartColumnIncreasing className="size-4 text-dawn-gold" />}
                            className="xl:col-span-4"
                        >
                            <div className="h-64">
                                {charts.byStatus.length === 0 ? (
                                    <EmptyChart />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={charts.byStatus}
                                                dataKey="value"
                                                nameKey="name"
                                                innerRadius={55}
                                                outerRadius={85}
                                                paddingAngle={2}
                                            >
                                                {charts.byStatus.map((entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                            <Legend />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </Panel>

                        <Panel
                            title="Joining year trend"
                            icon={<ChartColumnIncreasing className="size-4 text-dawn-gold" />}
                            className="xl:col-span-8"
                        >
                            <div className="h-64">
                                {charts.byJoinYear.length === 0 ? (
                                    <EmptyChart />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <LineChart data={charts.byJoinYear}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
                                            <XAxis dataKey="year" tick={{ fill: '#4b5b70', fontSize: 12 }} />
                                            <YAxis allowDecimals={false} tick={{ fill: '#4b5b70', fontSize: 12 }} />
                                            <Tooltip />
                                            <Line
                                                type="monotone"
                                                dataKey="members"
                                                stroke="#1D4F91"
                                                strokeWidth={2.5}
                                                dot={{ r: 4, fill: '#F7A81B' }}
                                            />
                                        </LineChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </Panel>
                    </section>

                    <section className="grid gap-6 xl:grid-cols-12">
                        <Panel
                            title="Top classifications"
                            icon={<ChartColumnIncreasing className="size-4 text-dawn-gold" />}
                            className="xl:col-span-7"
                        >
                            <div className="h-72">
                                {charts.byClassification.length === 0 ? (
                                    <EmptyChart />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={charts.byClassification}
                                            layout="vertical"
                                            margin={{ left: 16, right: 16 }}
                                        >
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
                                            <XAxis type="number" allowDecimals={false} />
                                            <YAxis
                                                type="category"
                                                dataKey="name"
                                                width={140}
                                                tick={{ fill: '#4b5b70', fontSize: 11 }}
                                            />
                                            <Tooltip />
                                            <Bar dataKey="value" fill="#1D4F91" radius={[0, 4, 4, 0]} />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </Panel>

                        <Panel
                            title="Profile completeness"
                            icon={<ChartColumnIncreasing className="size-4 text-dawn-gold" />}
                            className="xl:col-span-5"
                        >
                            <div className="h-72">
                                {charts.profileCompleteness.length === 0 ? (
                                    <EmptyChart />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart data={charts.profileCompleteness}>
                                            <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
                                            <XAxis dataKey="name" tick={{ fill: '#4b5b70', fontSize: 11 }} />
                                            <YAxis allowDecimals={false} />
                                            <Tooltip />
                                            <Legend />
                                            <Bar dataKey="complete" stackId="a" fill="#1D4F91" name="Complete" />
                                            <Bar dataKey="missing" stackId="a" fill="#F7A81B" name="Missing" />
                                        </BarChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </Panel>
                    </section>

                    <section className="grid gap-6 xl:grid-cols-12">
                        <Panel
                            title="Birthday distribution"
                            icon={<Cake className="size-4 text-dawn-gold" />}
                            className="xl:col-span-7"
                        >
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={charts.birthdaysByMonth}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e5eaf0" />
                                        <XAxis dataKey="month" tick={{ fill: '#4b5b70', fontSize: 12 }} />
                                        <YAxis allowDecimals={false} />
                                        <Tooltip />
                                        <Bar dataKey="members" fill="#F7A81B" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </Panel>

                        <Panel
                            title="Member types"
                            icon={<ChartColumnIncreasing className="size-4 text-dawn-gold" />}
                            className="xl:col-span-5"
                        >
                            <div className="h-64">
                                {charts.byType.length === 0 ? (
                                    <EmptyChart />
                                ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={charts.byType}
                                                dataKey="value"
                                                nameKey="name"
                                                outerRadius={90}
                                                label
                                            >
                                                {charts.byType.map((entry, index) => (
                                                    <Cell
                                                        key={entry.name}
                                                        fill={CHART_COLORS[index % CHART_COLORS.length]}
                                                    />
                                                ))}
                                            </Pie>
                                            <Tooltip />
                                        </PieChart>
                                    </ResponsiveContainer>
                                )}
                            </div>
                        </Panel>
                    </section>

                    <section className="grid gap-6 xl:grid-cols-3">
                        <Panel title="Upcoming birthdays" icon={<Cake className="size-4 text-dawn-gold" />}>
                            <ObservanceList items={upcomingBirthdays} empty="No upcoming birthdays." />
                        </Panel>
                        <Panel
                            title="Upcoming anniversaries"
                            icon={<HeartHandshake className="size-4 text-dawn-gold" />}
                        >
                            <ObservanceList items={upcomingAnniversaries} empty="No upcoming anniversaries." />
                        </Panel>
                        <Panel title="Recently joined" icon={<UserRound className="size-4 text-dawn-gold" />}>
                            {recentMembers.length === 0 ? (
                                <p className="text-sm text-dawn-ink/55">No recent join dates recorded.</p>
                            ) : (
                                <ul className="divide-y divide-dawn-navy/8">
                                    {recentMembers.map((member) => (
                                        <li key={member.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                                            <div className="min-w-0">
                                                <Link
                                                    href={route('members.show', member.id)}
                                                    className="font-medium text-dawn-navy dark:text-dawn-foam hover:text-dawn-blue dark:hover:text-dawn-sky dark:text-dawn-foam dark:hover:text-dawn-sky"
                                                >
                                                    {member.full_name}
                                                </Link>
                                                <p className="truncate text-xs text-dawn-ink/50">
                                                    {member.club_name ?? 'Club'} · {member.member_type ?? 'member'}
                                                </p>
                                            </div>
                                            <span className="shrink-0 text-xs text-dawn-ink/55">
                                                {member.member_since ?? '—'}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </Panel>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}

function EmptyChart() {
    return <p className="flex h-full items-center justify-center text-sm text-dawn-ink/50">No chart data yet.</p>;
}

function ObservanceList({ items, empty }: { items: Observance[]; empty: string }) {
    if (items.length === 0) {
        return <p className="text-sm text-dawn-ink/55">{empty}</p>;
    }

    return (
        <ul className="divide-y divide-dawn-navy/8">
            {items.map((item) => (
                <li key={`${item.id}-${item.month}-${item.day}`} className="flex items-center justify-between py-2.5 text-sm">
                    <Link href={route('members.show', item.id)} className="font-medium text-dawn-navy dark:text-dawn-foam hover:text-dawn-blue dark:hover:text-dawn-sky dark:text-dawn-foam dark:hover:text-dawn-sky">
                        {item.full_name}
                    </Link>
                    <span className="text-dawn-ink/55">{formatDayMonth(item.day, item.month)}</span>
                </li>
            ))}
        </ul>
    );
}
