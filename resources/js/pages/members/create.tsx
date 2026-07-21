import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import AddressForm from '@/pages/members/partials/AddressForm';
import ContactDetailsForm from '@/pages/members/partials/ContactDetailsForm';
import EmergencyContactsForm from '@/pages/members/partials/EmergencyContactsForm';
import EmploymentForm from '@/pages/members/partials/EmploymentForm';
import MembershipDetailsForm from '@/pages/members/partials/MembershipDetailsForm';
import PersonalDetailsForm from '@/pages/members/partials/PersonalDetailsForm';
import PrivacySettingsForm from '@/pages/members/partials/PrivacySettingsForm';
import {
    DEFAULT_PRIVACY,
    stripClientKeys,
    type AddressFormRow,
    type ContactFormRow,
    type EmergencyContactFormRow,
    type EmploymentFormRow,
    type FormErrors,
} from '@/pages/members/partials/types';
import { type BreadcrumbItem, type ClubOption, type SelectOption } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Members', href: route('members.index') },
    { title: 'Create', href: route('members.create') },
];

interface ClassificationOption {
    id: number;
    name: string;
    code: string | null;
}

interface MembersCreateProps {
    clubs: ClubOption[];
    classifications: ClassificationOption[];
    memberTypes: SelectOption[];
    statuses: SelectOption[];
    contactTypes: SelectOption[];
    addressTypes: SelectOption[];
}

export default function MembersCreate({
    clubs,
    classifications,
    memberTypes,
    statuses,
    contactTypes,
    addressTypes,
}: MembersCreateProps) {
    const { data, setData, transform, post, errors, processing } = useForm({
        first_name: '',
        middle_name: '',
        last_name: '',
        preferred_name: '',
        family_listing: '',
        birthday_month: null as number | null,
        birthday_day: null as number | null,
        anniversary_month: null as number | null,
        anniversary_day: null as number | null,
        occupation: '',
        notes: '',
        club_id: clubs.length === 1 ? clubs[0].id : (null as number | null),
        classification_id: null as number | null,
        official_member_id: '',
        member_type: memberTypes[0]?.value ?? 'active',
        status: statuses.find((option) => option.value === 'active')?.value ?? statuses[0]?.value ?? 'active',
        member_since: '',
        contacts: [] as ContactFormRow[],
        addresses: [] as AddressFormRow[],
        emergency_contacts: [] as EmergencyContactFormRow[],
        employments: [] as EmploymentFormRow[],
        privacy: { ...DEFAULT_PRIVACY },
    });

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
        post(route('members.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create member" />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                <UserPlus className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Create member
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    Add a new member
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    Personal details, membership, contacts, and privacy defaults
                                </p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            asChild
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link href={route('members.index')} className="inline-flex items-center gap-2">
                                <ArrowLeft className="size-4" />
                                Back to members
                            </Link>
                        </Button>
                    </section>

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

                        <PrivacySettingsForm
                            privacy={data.privacy}
                            errors={formErrors}
                            onChange={(privacy) => setData('privacy', privacy)}
                        />

                        <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Save className="size-4" />
                                Create member
                            </Button>
                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                            >
                                <Link href={route('members.index')}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
