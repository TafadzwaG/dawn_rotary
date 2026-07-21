import Can from '@/components/can';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import AddressForm from '@/pages/members/partials/AddressForm';
import ContactDetailsForm from '@/pages/members/partials/ContactDetailsForm';
import EmergencyContactsForm from '@/pages/members/partials/EmergencyContactsForm';
import EmploymentForm from '@/pages/members/partials/EmploymentForm';
import MembershipDetailsForm from '@/pages/members/partials/MembershipDetailsForm';
import PersonalDetailsForm from '@/pages/members/partials/PersonalDetailsForm';
import {
    createClientKey,
    stripClientKeys,
    type AddressFormRow,
    type ContactFormRow,
    type EmergencyContactFormRow,
    type EmploymentFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { type BreadcrumbItem, type ClubOption, type SelectOption } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Archive, ArrowLeft, ArrowRightLeft, Save } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

interface ClassificationOption {
    id: number;
    name: string;
    code: string | null;
}

interface MemberFormData {
    id: number;
    club_id: number | null;
    classification_id: number | null;
    official_member_id: string;
    first_name: string;
    middle_name: string | null;
    last_name: string;
    preferred_name: string | null;
    family_listing: string | null;
    member_type: string | null;
    status: string | null;
    member_since: string | null;
    birthday_month: number | null;
    birthday_day: number | null;
    anniversary_month: number | null;
    anniversary_day: number | null;
    occupation: string | null;
    notes: string | null;
    contacts: Array<Omit<ContactFormRow, '_key'> & { id?: number }>;
    addresses: Array<Omit<AddressFormRow, '_key'> & { id?: number }>;
    employments: Array<Omit<EmploymentFormRow, '_key'> & { id?: number }>;
    emergency_contacts: Array<Omit<EmergencyContactFormRow, '_key'> & { id?: number }>;
}

interface MembersEditProps {
    member: MemberFormData;
    clubs: ClubOption[];
    classifications: ClassificationOption[];
    memberTypes: SelectOption[];
    statuses: SelectOption[];
    contactTypes: SelectOption[];
    addressTypes: SelectOption[];
}

function withClientKeys<T extends { id?: number }>(
    rows: T[],
    defaults: Partial<T>,
): Array<T & { _key: string }> {
    return rows.map((row) => ({
        ...defaults,
        ...row,
        _key: createClientKey(),
    }));
}

function initials(firstName: string, lastName: string): string {
    return [firstName, lastName]
        .filter(Boolean)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('');
}

export default function MembersEdit({
    member,
    clubs,
    classifications,
    memberTypes,
    statuses,
    contactTypes,
    addressTypes,
}: MembersEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: `${member.first_name} ${member.last_name}`, href: route('members.show', member.id) },
        { title: 'Edit', href: route('members.edit', member.id) },
    ];

    const { data, setData, transform, put, errors, processing } = useForm({
        first_name: member.first_name,
        middle_name: member.middle_name ?? '',
        last_name: member.last_name,
        preferred_name: member.preferred_name ?? '',
        family_listing: member.family_listing ?? '',
        birthday_month: member.birthday_month,
        birthday_day: member.birthday_day,
        anniversary_month: member.anniversary_month,
        anniversary_day: member.anniversary_day,
        occupation: member.occupation ?? '',
        notes: member.notes ?? '',
        club_id: member.club_id,
        classification_id: member.classification_id,
        official_member_id: member.official_member_id,
        member_type: member.member_type ?? memberTypes[0]?.value ?? 'active',
        status: member.status ?? statuses[0]?.value ?? 'active',
        member_since: member.member_since ?? '',
        contacts: withClientKeys(member.contacts, {
            contact_type: contactTypes[0]?.value ?? 'email',
            contact_value: '',
            is_primary: false,
            visibility: 'club_members',
        }),
        addresses: withClientKeys(member.addresses, {
            address_type: addressTypes[0]?.value ?? 'home',
            address_line_1: '',
            is_primary: false,
            visibility: 'club_members',
        }),
        employments: withClientKeys(member.employments, {
            is_current: false,
            visibility: 'club_members',
        }),
        emergency_contacts: withClientKeys(member.emergency_contacts, {
            name: '',
            is_primary: false,
            visibility: 'private',
        }),
    });

    const [statusUpdate, setStatusUpdate] = useState(member.status ?? 'active');
    const [transferClubId, setTransferClubId] = useState('');
    const [transferReason, setTransferReason] = useState('');
    const [statusProcessing, setStatusProcessing] = useState(false);
    const [transferProcessing, setTransferProcessing] = useState(false);

    const formErrors = errors as FormErrors;

    transform((formData) => ({
        ...formData,
        contacts: stripClientKeys(formData.contacts),
        addresses: stripClientKeys(formData.addresses),
        emergency_contacts: stripClientKeys(formData.emergency_contacts),
        employments: stripClientKeys(formData.employments),
    }));

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('members.update', member.id));
    };

    const handleArchive = () => {
        const reason = window.prompt('Reason for archiving (optional):') ?? '';

        if (window.confirm('Archive this member? They will be hidden from the default directory.')) {
            router.delete(route('members.destroy', member.id), {
                data: { reason: reason || undefined },
            });
        }
    };

    const handleStatusUpdate = () => {
        setStatusProcessing(true);
        router.put(
            route('members.status.update', member.id),
            { status: statusUpdate },
            {
                preserveScroll: true,
                onFinish: () => setStatusProcessing(false),
            },
        );
    };

    const handleTransfer = () => {
        if (!transferClubId) {
            return;
        }

        setTransferProcessing(true);
        router.post(
            route('members.transfer', member.id),
            {
                destination_club_id: Number(transferClubId),
                reason: transferReason || undefined,
            },
            {
                preserveScroll: true,
                onFinish: () => setTransferProcessing(false),
            },
        );
    };

    const transferClubs = clubs.filter((club) => club.id !== member.club_id);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${member.first_name} ${member.last_name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-dawn-navy text-sm font-semibold tracking-wide text-white">
                                {initials(member.first_name, member.last_name)}
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Edit member
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    {member.first_name} {member.last_name}
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">{member.official_member_id}</p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Can permission="members.archive">
                                <Button
                                    variant="outline"
                                    onClick={handleArchive}
                                    className="rounded-sm border-rose-200 text-rose-700 hover:bg-rose-50"
                                >
                                    <Archive className="size-4" />
                                    Archive
                                </Button>
                            </Can>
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
                    </section>

                    <div className="grid gap-6 xl:grid-cols-12">
                        <Can permission="members.update">
                            <section className="space-y-4 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 xl:col-span-5">
                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Status update</h2>
                                    <p className="text-sm text-dawn-ink/55">Change membership status with audit trail</p>
                                </div>
                                <div className="grid gap-3">
                                    <Label htmlFor="status_update" className="text-dawn-ink/70">
                                        New status
                                    </Label>
                                    <Select value={statusUpdate} onValueChange={setStatusUpdate}>
                                        <SelectTrigger id="status_update" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {statuses.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <Button
                                        type="button"
                                        disabled={statusProcessing}
                                        onClick={handleStatusUpdate}
                                        className="rounded-sm bg-dawn-navy text-white hover:bg-dawn-blue"
                                    >
                                        Update status
                                    </Button>
                                </div>
                            </section>
                        </Can>

                        <Can permission="members.transfer">
                            <section className="space-y-4 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 xl:col-span-7">
                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Transfer member</h2>
                                    <p className="text-sm text-dawn-ink/55">Move member to another club</p>
                                </div>
                                <div className="grid gap-3 md:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="destination_club_id" className="text-dawn-ink/70">
                                            Destination club
                                        </Label>
                                        <Select value={transferClubId || 'none'} onValueChange={setTransferClubId}>
                                            <SelectTrigger id="destination_club_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                                <SelectValue placeholder="Select club" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="none">Select club</SelectItem>
                                                {transferClubs.map((club) => (
                                                    <SelectItem key={club.id} value={String(club.id)}>
                                                        {club.name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="grid gap-2">
                                        <Label htmlFor="transfer_reason" className="text-dawn-ink/70">
                                            Reason
                                        </Label>
                                        <input
                                            id="transfer_reason"
                                            value={transferReason}
                                            onChange={(e) => setTransferReason(e.target.value)}
                                            className="border-input h-9 w-full rounded-md border border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel px-3 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-dawn-blue/30"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <Button
                                            type="button"
                                            disabled={transferProcessing || !transferClubId || transferClubId === 'none'}
                                            onClick={handleTransfer}
                                            className="rounded-sm bg-dawn-blue text-white hover:bg-dawn-navy"
                                        >
                                            <ArrowRightLeft className="size-4" />
                                            Transfer member
                                        </Button>
                                    </div>
                                </div>
                            </section>
                        </Can>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-8 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7 lg:p-8"
                    >
                        <PersonalDetailsForm
                            data={data}
                            errors={formErrors}
                            setData={(key, value) => setData(key, value)}
                        />

                        <MembershipDetailsForm
                            data={data}
                            errors={formErrors}
                            clubs={clubs}
                            classifications={classifications}
                            memberTypes={memberTypes}
                            statuses={statuses}
                            setData={(key, value) => setData(key, value)}
                        />

                        <ContactDetailsForm
                            contacts={data.contacts}
                            contactTypes={contactTypes}
                            errors={formErrors}
                            onChange={(contacts) => setData('contacts', contacts)}
                        />

                        <AddressForm
                            addresses={data.addresses}
                            addressTypes={addressTypes}
                            errors={formErrors}
                            onChange={(addresses) => setData('addresses', addresses)}
                        />

                        <EmploymentForm
                            employments={data.employments}
                            errors={formErrors}
                            onChange={(employments) => setData('employments', employments)}
                        />

                        <EmergencyContactsForm
                            emergencyContacts={data.emergency_contacts}
                            errors={formErrors}
                            onChange={(emergency_contacts) => setData('emergency_contacts', emergency_contacts)}
                        />

                        <InputError message={formErrors.message} />

                        <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Save className="size-4" />
                                Save changes
                            </Button>
                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                            >
                                <Link href={route('members.show', member.id)}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
