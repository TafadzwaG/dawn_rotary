import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type UserDetail } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Building2,
    Clock3,
    KeyRound,
    Mail,
    MapPinned,
    Pencil,
    Phone,
    Shield,
    Trash2,
    UserRound,
} from 'lucide-react';

interface UsersShowProps {
    user: UserDetail;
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

function roleLabel(name: string): string {
    return name
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function statusTone(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-800 ring-emerald-500/20';
        case 'pending':
            return 'bg-amber-500/12 text-amber-800 ring-amber-500/20';
        case 'suspended':
        case 'locked':
            return 'bg-rose-500/12 text-rose-800 ring-rose-500/20';
        default:
            return 'bg-dawn-navy/8 text-dawn-navy dark:text-dawn-foam ring-dawn-navy/15';
    }
}

function DetailRow({
    label,
    value,
    icon: Icon,
}: {
    label: string;
    value: string;
    icon: typeof Phone;
}) {
    return (
        <div className="flex items-start gap-3 border-b border-dawn-navy/8 dark:border-white/10 py-3 last:border-b-0 last:pb-0 first:pt-0">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                <Icon className="size-3.5" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">{label}</p>
                <p className="mt-0.5 text-sm font-medium text-dawn-navy dark:text-dawn-foam break-words">{value}</p>
            </div>
        </div>
    );
}

export default function UsersShow({ user }: UsersShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Users', href: route('users.index') },
        { title: user.name, href: route('users.show', user.id) },
    ];

    const handleDelete = () => {
        if (window.confirm(`Delete ${user.name}? This action cannot be undone.`)) {
            router.delete(route('users.destroy', user.id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={user.name} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue font-semibold tracking-wide text-dawn-gold">
                                    {initials(user.name) || <UserRound className="size-6" />}
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <Shield className="size-3.5" />
                                        Directory account
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        {user.name}
                                    </h1>
                                    <p className="mt-1 flex items-center gap-1.5 text-sm text-dawn-ink/65">
                                        <Mail className="size-3.5 shrink-0" />
                                        {user.email}
                                    </p>
                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        <span
                                            className={`inline-flex items-center rounded-sm px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${statusTone(user.status)}`}
                                        >
                                            {user.status_label}
                                        </span>
                                        {user.must_change_password && (
                                            <span className="inline-flex items-center gap-1 rounded-sm bg-amber-500/12 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-500/20">
                                                <KeyRound className="size-3" />
                                                Must change password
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
                                    <Link href={route('users.index')} className="inline-flex items-center gap-2">
                                        <ArrowLeft className="size-4" />
                                        Back to users
                                    </Link>
                                </Button>
                                <Can permission="users.update">
                                    <Button
                                        asChild
                                        className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                    >
                                        <Link href={route('users.edit', user.id)} className="inline-flex items-center gap-2">
                                            <Pencil className="size-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                </Can>
                                <Can permission="users.delete">
                                    <Button
                                        variant="outline"
                                        onClick={handleDelete}
                                        className="rounded-sm border-rose-200 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                                    >
                                        <Trash2 className="size-4" />
                                        Delete
                                    </Button>
                                </Can>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <div className="border-l-2 border-dawn-gold bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Roles
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{user.roles.length}</p>
                                <p className="text-xs text-dawn-ink/55">assigned to this account</p>
                            </div>
                            <div className="border-l-2 border-dawn-blue bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Club
                                </p>
                                <p className="mt-1 truncate text-lg font-semibold text-dawn-navy dark:text-dawn-foam">
                                    {user.club?.name ?? '—'}
                                </p>
                                <p className="text-xs text-dawn-ink/55">membership scope</p>
                            </div>
                            <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Last login
                                </p>
                                <p className="mt-1 text-sm font-semibold text-dawn-navy dark:text-dawn-foam">
                                    {formatDate(user.last_login_at)}
                                </p>
                                <p className="text-xs text-dawn-ink/55">{user.last_login_ip ?? 'No IP recorded'}</p>
                            </div>
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-12">
                        <section className="space-y-1 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-5">
                            <div className="mb-4 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Account details</h2>
                                <p className="text-sm text-dawn-ink/55">Contact and organisational placement</p>
                            </div>

                            <DetailRow label="Phone" value={user.phone ?? '—'} icon={Phone} />
                            <DetailRow label="Club" value={user.club?.name ?? '—'} icon={Building2} />
                            <DetailRow label="District" value={user.district?.name ?? '—'} icon={MapPinned} />
                            <DetailRow
                                label="Must change password"
                                value={user.must_change_password ? 'Yes' : 'No'}
                                icon={KeyRound}
                            />
                        </section>

                        <section className="space-y-5 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-7">
                            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Roles</h2>
                                <p className="text-sm text-dawn-ink/55">Access levels granted to this user</p>
                            </div>

                            {user.roles.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {user.roles.map((role) => (
                                        <span
                                            key={role}
                                            className="inline-flex items-center gap-1.5 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-3 py-1.5 text-sm font-medium text-dawn-navy dark:text-dawn-foam"
                                        >
                                            <Shield className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                            {roleLabel(role)}
                                            <span className="font-mono text-xs text-dawn-ink/45">{role}</span>
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="border border-dashed border-dawn-navy/15 dark:border-white/15 bg-dawn-mist/30 dark:bg-white/5 px-4 py-8 text-center">
                                    <p className="text-sm text-dawn-ink/55">No roles assigned.</p>
                                </div>
                            )}

                            <div className="border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                                <div className="mb-3 flex items-center gap-2">
                                    <Clock3 className="size-4 text-dawn-blue dark:text-dawn-sky" />
                                    <h3 className="text-sm font-semibold text-dawn-navy dark:text-dawn-foam">Activity</h3>
                                </div>
                                <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="border-l-2 border-dawn-gold/80 bg-dawn-mist/35 dark:bg-white/5 px-3 py-2.5">
                                        <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                            Last login
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                            {formatDate(user.last_login_at)}
                                        </p>
                                    </div>
                                    <div className="border-l-2 border-dawn-blue/60 bg-dawn-mist/35 dark:bg-white/5 px-3 py-2.5">
                                        <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                            Last login IP
                                        </p>
                                        <p className="mt-1 font-mono text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                            {user.last_login_ip ?? '—'}
                                        </p>
                                    </div>
                                    <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-dawn-mist/35 dark:bg-white/5 px-3 py-2.5">
                                        <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                            Email verified
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                            {formatDate(user.email_verified_at)}
                                        </p>
                                    </div>
                                    <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-dawn-mist/35 dark:bg-white/5 px-3 py-2.5">
                                        <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                            Created
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                            {formatDate(user.created_at)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
