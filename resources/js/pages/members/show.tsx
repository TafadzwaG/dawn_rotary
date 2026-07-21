import Can from '@/components/can';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import CreateMemberLoginDialog from '@/pages/members/partials/CreateMemberLoginDialog';
import MembershipCardDialog from '@/pages/members/partials/MembershipCardDialog';
import MemberProfileDocumentDialog from '@/pages/members/partials/MemberProfileDocumentDialog';
import MemberStatusBadge from '@/pages/members/partials/MemberStatusBadge';
import { MONTH_OPTIONS } from '@/pages/members/partials/types';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeCheck,
    Briefcase,
    Building2,
    Cake,
    CalendarDays,
    Camera,
    FileText,
    Globe,
    HeartHandshake,
    History,
    Home,
    IdCard,
    Mail,
    MapPinned,
    MapPin,
    NotebookPen,
    Pencil,
    Phone,
    PhoneCall,
    ShieldAlert,
    Smartphone,
    Tags,
    Trash2,
    UserRound,
    Users,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';

type TabId = 'overview' | 'contacts' | 'addresses' | 'employment' | 'emergency' | 'documents';

interface MemberProfile {
    id: number;
    official_member_id?: string;
    first_name: string;
    middle_name?: string | null;
    last_name: string;
    preferred_name?: string | null;
    family_listing?: string | null;
    full_name: string;
    profile_photo_path?: string | null;
    profile_photo_url?: string | null;
    has_login?: boolean;
    login_email?: string | null;
    user_id?: number | null;
    member_type?: string;
    member_type_label?: string;
    status?: string;
    status_label?: string;
    member_since?: string | null;
    birthday_month?: number | null;
    birthday_day?: number | null;
    anniversary_month?: number | null;
    anniversary_day?: number | null;
    occupation?: string | null;
    notes?: string | null;
    club?: {
        id: number;
        name: string;
        code?: string | null;
        district?: { id: number; name: string; code?: string | null } | null;
    } | null;
    classification?: { id: number; name: string; code?: string | null } | null;
    contacts?: Array<{
        id: number;
        contact_type: string;
        contact_type_label?: string;
        contact_value: string;
        label?: string | null;
        is_primary?: boolean;
        visibility_label?: string;
    }>;
    addresses?: Array<{
        id: number;
        address_type: string;
        address_type_label?: string;
        address_line_1: string;
        address_line_2?: string | null;
        suburb?: string | null;
        city?: string | null;
        province?: string | null;
        country?: string | null;
        postal_code?: string | null;
        is_primary?: boolean;
    }>;
    employments?: Array<{
        id: number;
        organisation_name?: string | null;
        position?: string | null;
        department?: string | null;
        business_address?: string | null;
        office_phone?: string | null;
        website?: string | null;
        started_at?: string | null;
        ended_at?: string | null;
        is_current?: boolean;
    }>;
    emergency_contacts?: Array<{
        id: number;
        name: string;
        relationship?: string | null;
        phone?: string | null;
        alternative_phone?: string | null;
        email?: string | null;
        address?: string | null;
        is_primary?: boolean;
    }>;
}

interface MembersShowProps {
    member: MemberProfile;
}

const TABS: Array<{ id: TabId; label: string; icon: typeof UserRound }> = [
    { id: 'overview', label: 'Overview', icon: UserRound },
    { id: 'contacts', label: 'Contacts', icon: Phone },
    { id: 'addresses', label: 'Addresses', icon: MapPin },
    { id: 'employment', label: 'Employment', icon: Briefcase },
    { id: 'emergency', label: 'Emergency', icon: ShieldAlert },
    { id: 'documents', label: 'Documents', icon: FileText },
];

function formatMonthDay(month?: number | null, day?: number | null): string {
    if (!month && !day) {
        return '—';
    }

    const monthLabel = MONTH_OPTIONS.find((option) => Number(option.value) === month)?.label;
    const parts = [monthLabel, day ? String(day) : null].filter(Boolean);

    return parts.join(' ') || '—';
}

function formatDate(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleDateString();
}

function initials(name: string): string {
    return name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

function contactIcon(type: string) {
    switch (type) {
        case 'email':
            return Mail;
        case 'cell_phone':
        case 'text_message':
            return Smartphone;
        case 'home_phone':
        case 'office_phone':
        case 'fax':
            return PhoneCall;
        case 'website':
            return Globe;
        default:
            return Phone;
    }
}

function FactCard({
    icon: Icon,
    label,
    value,
}: {
    icon: typeof IdCard;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 px-4 py-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                <Icon className="size-4" />
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">{label}</p>
                <p className="mt-1 break-words text-sm font-semibold text-dawn-navy dark:text-dawn-foam">{value}</p>
            </div>
        </div>
    );
}

function EmptyState({ icon: Icon, title, detail }: { icon: typeof FileText; title: string; detail: string }) {
    return (
        <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
            <div className="flex size-14 items-center justify-center rounded-sm bg-dawn-mist dark:bg-dawn-panel text-dawn-blue dark:text-dawn-sky">
                <Icon className="size-6" />
            </div>
            <p className="mt-4 font-semibold text-dawn-navy dark:text-dawn-foam">{title}</p>
            <p className="mt-1 max-w-sm text-sm text-dawn-ink/55">{detail}</p>
        </div>
    );
}

function SectionHeading({ icon: Icon, title, count }: { icon: typeof Phone; title: string; count?: number }) {
    return (
        <div className="mb-4 flex items-center gap-2 border-b border-dawn-navy/8 dark:border-white/10 pb-3">
            <Icon className="size-4 text-dawn-gold" />
            <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">{title}</h2>
            {typeof count === 'number' && (
                <span className="rounded-sm bg-dawn-navy px-2 py-0.5 text-xs font-semibold text-white">{count}</span>
            )}
        </div>
    );
}

function PrimaryBadge() {
    return (
        <span className="inline-flex items-center gap-1 rounded-sm bg-dawn-gold/20 px-1.5 py-0.5 text-[11px] font-semibold text-dawn-navy dark:text-dawn-navy">
            <BadgeCheck className="size-3" />
            Primary
        </span>
    );
}

export default function MembersShow({ member }: MembersShowProps) {
    const [activeTab, setActiveTab] = useState<TabId>('overview');
    const [photoUploading, setPhotoUploading] = useState(false);
    const photoInputRef = useRef<HTMLInputElement>(null);

    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: member.full_name, href: route('members.show', member.id) },
    ];

    const contacts = member.contacts ?? [];
    const addresses = member.addresses ?? [];
    const employments = member.employments ?? [];
    const emergencyContacts = member.emergency_contacts ?? [];
    const photoUrl = member.profile_photo_url ?? null;

    const primaryEmail = contacts.find((c) => c.contact_type === 'email' && c.is_primary)
        ?? contacts.find((c) => c.contact_type === 'email');
    const primaryPhone = contacts.find((c) => ['cell_phone', 'home_phone', 'office_phone'].includes(c.contact_type) && c.is_primary)
        ?? contacts.find((c) => ['cell_phone', 'home_phone', 'office_phone'].includes(c.contact_type));

    const tabCounts = useMemo(
        () => ({
            contacts: contacts.length,
            addresses: addresses.length,
            employment: employments.length,
            emergency: emergencyContacts.length,
        }),
        [contacts.length, addresses.length, employments.length, emergencyContacts.length],
    );

    const uploadPhoto = (file: File) => {
        setPhotoUploading(true);
        router.post(
            route('members.photo.store', member.id),
            { photo: file },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setPhotoUploading(false);
                    if (photoInputRef.current) {
                        photoInputRef.current.value = '';
                    }
                },
            },
        );
    };

    const removePhoto = () => {
        if (!confirm('Remove this member photo?')) {
            return;
        }

        setPhotoUploading(true);
        router.delete(route('members.photo.destroy', member.id), {
            preserveScroll: true,
            onFinish: () => setPhotoUploading(false),
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={member.full_name} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="relative">
                                    <div className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-dawn-navy text-xl font-semibold tracking-wide text-white ring-2 ring-dawn-gold/40">
                                        {photoUrl ? (
                                            <img
                                                src={photoUrl}
                                                alt={member.full_name}
                                                className="size-full object-cover"
                                            />
                                        ) : (
                                            initials(member.full_name)
                                        )}
                                    </div>

                                    <Can
                                        permission="members.manage-photo"
                                        fallback={
                                            <span className="absolute -right-1 -bottom-1 flex size-7 items-center justify-center rounded-sm bg-dawn-gold text-dawn-navy shadow">
                                                <UserRound className="size-3.5" />
                                            </span>
                                        }
                                    >
                                        <input
                                            ref={photoInputRef}
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className="sr-only"
                                            onChange={(event) => {
                                                const file = event.target.files?.[0];
                                                if (file) {
                                                    uploadPhoto(file);
                                                }
                                            }}
                                        />
                                        <button
                                            type="button"
                                            disabled={photoUploading}
                                            onClick={() => photoInputRef.current?.click()}
                                            title={photoUrl ? 'Change photo' : 'Upload photo'}
                                            className="absolute -right-1 -bottom-1 flex size-7 cursor-pointer items-center justify-center rounded-sm bg-dawn-gold text-dawn-navy shadow transition hover:bg-[#ffc14d] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            <Camera className="size-3.5" />
                                        </button>
                                        {photoUrl && (
                                            <button
                                                type="button"
                                                disabled={photoUploading}
                                                onClick={removePhoto}
                                                title="Remove photo"
                                                className="absolute -top-1 -right-1 flex size-6 cursor-pointer items-center justify-center rounded-sm bg-white text-red-600 shadow ring-1 ring-dawn-navy/10 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-dawn-panel dark:ring-white/15"
                                            >
                                                <Trash2 className="size-3" />
                                            </button>
                                        )}
                                    </Can>
                                </div>

                                <div className="min-w-0">
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <IdCard className="size-3.5" />
                                        Member profile
                                    </p>
                                    <h1 className="mt-1 text-3xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam">
                                        {member.full_name}
                                    </h1>
                                    {member.preferred_name && (
                                        <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-dawn-ink/60">
                                            <HeartHandshake className="size-3.5" />
                                            Preferred: {member.preferred_name}
                                        </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap items-center gap-2">
                                        {member.status && (
                                            <MemberStatusBadge status={member.status} label={member.status_label} />
                                        )}
                                        {member.member_type_label && (
                                            <span className="inline-flex items-center gap-1 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-dawn-cream/80 dark:bg-white/5 px-2 py-0.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam">
                                                <BadgeCheck className="size-3" />
                                                {member.member_type_label}
                                            </span>
                                        )}
                                        {member.club?.name && (
                                            <span className="inline-flex items-center gap-1 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-white dark:bg-dawn-panel px-2 py-0.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam">
                                                <Building2 className="size-3" />
                                                {member.club.name}
                                            </span>
                                        )}
                                        {member.classification?.name && (
                                            <span className="inline-flex items-center gap-1 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-white dark:bg-dawn-panel px-2 py-0.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam">
                                                <Tags className="size-3" />
                                                {member.classification.name}
                                            </span>
                                        )}
                                    </div>

                                    <div className="mt-4 flex flex-wrap gap-2">
                                        {primaryEmail && (
                                            <a
                                                href={`mailto:${primaryEmail.contact_value}`}
                                                className="inline-flex items-center gap-1.5 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-2.5 py-1.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold"
                                            >
                                                <Mail className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                                {primaryEmail.contact_value}
                                            </a>
                                        )}
                                        {primaryPhone && (
                                            <a
                                                href={`tel:${primaryPhone.contact_value}`}
                                                className="inline-flex items-center gap-1.5 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-2.5 py-1.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold"
                                            >
                                                <Smartphone className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                                {primaryPhone.contact_value}
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                                >
                                    <Link href={route('members.index')} className="inline-flex items-center gap-2">
                                        <ArrowLeft className="size-4" />
                                        Back
                                    </Link>
                                </Button>
                                <MembershipCardDialog
                                    member={member}
                                    primaryPhone={primaryPhone?.contact_value}
                                />
                                <Can permission="members.export">
                                    <MemberProfileDocumentDialog member={member} />
                                </Can>
                                <Can role="super-admin">
                                    {member.has_login ? (
                                        <Button
                                            variant="outline"
                                            asChild
                                            className="rounded-sm border-dawn-navy/20 text-dawn-navy dark:border-white/20 dark:text-dawn-foam"
                                        >
                                            <Link href={route('users.show', member.user_id)} className="inline-flex items-center gap-2">
                                                View login
                                            </Link>
                                        </Button>
                                    ) : (
                                        <CreateMemberLoginDialog
                                            member={member}
                                            trigger={
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    className="cursor-pointer rounded-sm border-dawn-navy/20 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/20 dark:text-dawn-foam dark:hover:bg-white/10"
                                                >
                                                    Create login
                                                </Button>
                                            }
                                        />
                                    )}
                                </Can>
                                <Can permission="members.manage-privacy">
                                    <Button variant="outline" asChild className="rounded-sm border-dawn-navy/20 dark:border-white/20">
                                        <Link
                                            href={route('members.privacy.edit', member.id)}
                                            className="inline-flex items-center gap-2"
                                        >
                                            <ShieldAlert className="size-4" />
                                            Privacy
                                        </Link>
                                    </Button>
                                </Can>
                                <Can permission="members.view-history">
                                    <Button variant="outline" asChild className="rounded-sm border-dawn-navy/20 dark:border-white/20">
                                        <Link
                                            href={route('members.history', member.id)}
                                            className="inline-flex items-center gap-2"
                                        >
                                            <History className="size-4" />
                                            History
                                        </Link>
                                    </Button>
                                </Can>
                                <Can permission="members.update">
                                    <Button
                                        asChild
                                        className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                    >
                                        <Link
                                            href={route('members.edit', member.id)}
                                            className="inline-flex items-center gap-2"
                                        >
                                            <Pencil className="size-4" />
                                            Edit
                                        </Link>
                                    </Button>
                                </Can>
                            </div>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                            <FactCard icon={IdCard} label="Official member ID" value={member.official_member_id ?? '—'} />
                            <FactCard icon={CalendarDays} label="Member since" value={formatDate(member.member_since)} />
                            <FactCard icon={Cake} label="Birthday" value={formatMonthDay(member.birthday_month, member.birthday_day)} />
                            <FactCard
                                icon={HeartHandshake}
                                label="Anniversary"
                                value={formatMonthDay(member.anniversary_month, member.anniversary_day)}
                            />
                        </div>
                    </section>

                    <div className="flex flex-wrap gap-1 border-b border-dawn-navy/10 dark:border-white/10 pb-1">
                        {TABS.map(({ id, label, icon: Icon }) => {
                            const count = id in tabCounts ? tabCounts[id as keyof typeof tabCounts] : undefined;

                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => setActiveTab(id)}
                                    className={`inline-flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                                        activeTab === id
                                            ? 'border-dawn-gold text-dawn-navy dark:text-dawn-foam'
                                            : 'border-transparent text-dawn-ink/55 hover:text-dawn-navy dark:hover:text-dawn-foam dark:text-dawn-foam'
                                    }`}
                                >
                                    <Icon className="size-4" />
                                    {label}
                                    {typeof count === 'number' && (
                                        <span
                                            className={`rounded-sm px-1.5 py-0.5 text-[11px] font-semibold ${
                                                activeTab === id
                                                    ? 'bg-dawn-navy text-white'
                                                    : 'bg-dawn-mist dark:bg-dawn-panel text-dawn-ink/70'
                                            }`}
                                        >
                                            {count}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>

                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7">
                        {activeTab === 'overview' && (
                            <div>
                                <SectionHeading icon={UserRound} title="Personal & membership details" />
                                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                                    <FactCard icon={Building2} label="Club" value={member.club?.name ?? '—'} />
                                    <FactCard
                                        icon={MapPinned}
                                        label="District"
                                        value={member.club?.district?.name ?? '—'}
                                    />
                                    <FactCard
                                        icon={Tags}
                                        label="Classification"
                                        value={member.classification?.name ?? '—'}
                                    />
                                    <FactCard icon={Briefcase} label="Occupation" value={member.occupation ?? '—'} />
                                    <FactCard icon={Users} label="Family listing" value={member.family_listing ?? '—'} />
                                    <FactCard
                                        icon={BadgeCheck}
                                        label="Member type"
                                        value={member.member_type_label ?? '—'}
                                    />
                                </div>

                                {member.notes && (
                                    <div className="mt-5 flex items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 p-4">
                                        <NotebookPen className="mt-0.5 size-4 text-dawn-gold" />
                                        <div>
                                            <p className="text-xs font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                                Notes
                                            </p>
                                            <p className="mt-1 text-sm text-dawn-navy dark:text-dawn-foam whitespace-pre-wrap">{member.notes}</p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'contacts' && (
                            <div>
                                <SectionHeading icon={Phone} title="Contact channels" count={contacts.length} />
                                {contacts.length === 0 ? (
                                    <EmptyState
                                        icon={Phone}
                                        title="No contacts available"
                                        detail="Phone numbers and emails for this member are hidden or not yet recorded."
                                    />
                                ) : (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {contacts.map((contact) => {
                                            const Icon = contactIcon(contact.contact_type);

                                            return (
                                                <div
                                                    key={contact.id}
                                                    className="flex items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 p-4"
                                                >
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                                        <Icon className="size-4" />
                                                    </div>
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <p className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                                {contact.contact_type_label ?? contact.contact_type}
                                                            </p>
                                                            {contact.is_primary && <PrimaryBadge />}
                                                        </div>
                                                        <p className="mt-1 break-all text-sm text-dawn-ink/75">
                                                            {contact.contact_value}
                                                        </p>
                                                        {(contact.label || contact.visibility_label) && (
                                                            <p className="mt-1 text-xs text-dawn-ink/50">
                                                                {[contact.label, contact.visibility_label]
                                                                    .filter(Boolean)
                                                                    .join(' · ')}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'addresses' && (
                            <div>
                                <SectionHeading icon={MapPin} title="Addresses" count={addresses.length} />
                                {addresses.length === 0 ? (
                                    <EmptyState
                                        icon={Home}
                                        title="No addresses available"
                                        detail="Home or business addresses are hidden or have not been added yet."
                                    />
                                ) : (
                                    <div className="grid gap-3 lg:grid-cols-2">
                                        {addresses.map((address) => (
                                            <div
                                                key={address.id}
                                                className="flex items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 p-4"
                                            >
                                                <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                                    <Home className="size-4" />
                                                </div>
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <p className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                            {address.address_type_label ?? address.address_type}
                                                        </p>
                                                        {address.is_primary && <PrimaryBadge />}
                                                    </div>
                                                    <p className="mt-1 text-sm text-dawn-ink/75">
                                                        {[address.address_line_1, address.address_line_2]
                                                            .filter(Boolean)
                                                            .join(', ')}
                                                    </p>
                                                    <p className="text-sm text-dawn-ink/65">
                                                        {[
                                                            address.suburb,
                                                            address.city,
                                                            address.province,
                                                            address.postal_code,
                                                        ]
                                                            .filter(Boolean)
                                                            .join(', ')}
                                                    </p>
                                                    {address.country && (
                                                        <p className="mt-1 inline-flex items-center gap-1 text-xs text-dawn-ink/50">
                                                            <Globe className="size-3" />
                                                            {address.country}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'employment' && (
                            <div>
                                <SectionHeading icon={Briefcase} title="Employment" count={employments.length} />
                                {employments.length === 0 ? (
                                    <EmptyState
                                        icon={Briefcase}
                                        title="No employment records"
                                        detail="Organisation and role details are hidden or not recorded for this member."
                                    />
                                ) : (
                                    <div className="space-y-3">
                                        {employments.map((employment) => (
                                            <div
                                                key={employment.id}
                                                className="border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 p-4"
                                            >
                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                                            <Building2 className="size-4" />
                                                        </div>
                                                        <div>
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                <p className="font-semibold text-dawn-navy dark:text-dawn-foam">
                                                                    {employment.organisation_name ?? 'Organisation'}
                                                                </p>
                                                                {employment.is_current && (
                                                                    <span className="inline-flex items-center gap-1 rounded-sm bg-emerald-500/12 px-1.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                                                                        <BadgeCheck className="size-3" />
                                                                        Current
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-dawn-ink/70">
                                                                <Briefcase className="size-3.5" />
                                                                {[employment.position, employment.department]
                                                                    .filter(Boolean)
                                                                    .join(' · ') || '—'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="mt-3 grid gap-2 text-sm text-dawn-ink/65 sm:grid-cols-2">
                                                    {employment.business_address && (
                                                        <p className="inline-flex items-start gap-1.5">
                                                            <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                            {employment.business_address}
                                                        </p>
                                                    )}
                                                    {employment.office_phone && (
                                                        <p className="inline-flex items-center gap-1.5">
                                                            <PhoneCall className="size-3.5" />
                                                            {employment.office_phone}
                                                        </p>
                                                    )}
                                                    {employment.website && (
                                                        <p className="inline-flex items-center gap-1.5">
                                                            <Globe className="size-3.5" />
                                                            {employment.website}
                                                        </p>
                                                    )}
                                                    {(employment.started_at || employment.ended_at) && (
                                                        <p className="inline-flex items-center gap-1.5">
                                                            <CalendarDays className="size-3.5" />
                                                            {formatDate(employment.started_at)} –{' '}
                                                            {employment.ended_at
                                                                ? formatDate(employment.ended_at)
                                                                : 'Present'}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'emergency' && (
                            <div>
                                <SectionHeading
                                    icon={ShieldAlert}
                                    title="Emergency contacts"
                                    count={emergencyContacts.length}
                                />
                                {emergencyContacts.length === 0 ? (
                                    <EmptyState
                                        icon={ShieldAlert}
                                        title="No emergency contacts"
                                        detail="ICE details require permission or have not been provided for this member."
                                    />
                                ) : (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {emergencyContacts.map((contact) => (
                                            <div
                                                key={contact.id}
                                                className="border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 p-4"
                                            >
                                                <div className="flex items-start gap-3">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                                        <ShieldAlert className="size-4" />
                                                    </div>
                                                    <div>
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <p className="font-semibold text-dawn-navy dark:text-dawn-foam">{contact.name}</p>
                                                            {contact.is_primary && <PrimaryBadge />}
                                                        </div>
                                                        {contact.relationship && (
                                                            <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-dawn-ink/60">
                                                                <Users className="size-3.5" />
                                                                {contact.relationship}
                                                            </p>
                                                        )}
                                                        <div className="mt-2 space-y-1 text-sm text-dawn-ink/70">
                                                            <p className="inline-flex items-center gap-1.5">
                                                                <Phone className="size-3.5" />
                                                                {contact.phone ?? '—'}
                                                            </p>
                                                            {contact.alternative_phone && (
                                                                <p className="inline-flex items-center gap-1.5">
                                                                    <PhoneCall className="size-3.5" />
                                                                    {contact.alternative_phone}
                                                                </p>
                                                            )}
                                                            {contact.email && (
                                                                <p className="inline-flex items-center gap-1.5">
                                                                    <Mail className="size-3.5" />
                                                                    {contact.email}
                                                                </p>
                                                            )}
                                                            {contact.address && (
                                                                <p className="inline-flex items-start gap-1.5">
                                                                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                                    {contact.address}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {activeTab === 'documents' && (
                            <EmptyState
                                icon={FileText}
                                title="Documents"
                                detail="Upload and download member documents from the edit workspace when document management is enabled for your role."
                            />
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
