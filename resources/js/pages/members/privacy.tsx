import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import PrivacySettingsForm from '@/pages/members/partials/PrivacySettingsForm';
import { DEFAULT_PRIVACY, type FormErrors, type PrivacyFormData } from '@/pages/members/partials/types';
import { type BreadcrumbItem, type SelectOption } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, EyeOff, Info, Save, Shield } from 'lucide-react';
import { FormEventHandler, useMemo } from 'react';

interface MembersPrivacyProps {
    member: {
        id: number;
        full_name: string;
    };
    privacy: Partial<PrivacyFormData> | null;
    visibilityLevels: SelectOption[];
}

export default function MembersPrivacy({ member, privacy, visibilityLevels }: MembersPrivacyProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: member.full_name, href: route('members.show', member.id) },
        { title: 'Privacy', href: route('members.privacy.edit', member.id) },
    ];

    const { data, setData, put, errors, processing, isDirty } = useForm({
        ...DEFAULT_PRIVACY,
        ...privacy,
    });

    const formErrors = errors as FormErrors;

    const visibilityLabel = useMemo(() => {
        return visibilityLevels.find((level) => level.value === data.directory_visibility)?.label ?? 'Club members';
    }, [data.directory_visibility, visibilityLevels]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('members.privacy.update', member.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Privacy — ${member.full_name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-6 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6">
                        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                            <div className="flex items-start gap-4">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                    <Shield className="size-6" />
                                </div>
                                <div>
                                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                        <EyeOff className="size-3.5" />
                                        Privacy settings
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        {member.full_name}
                                    </h1>
                                    <p className="mt-1 text-sm text-dawn-ink/65">
                                        Choose what appears in the club directory and who can view the profile.
                                    </p>
                                    <div className="mt-3 inline-flex items-center gap-2 rounded-sm border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-2.5 py-1.5 text-xs font-medium text-dawn-navy dark:text-dawn-foam">
                                        <Shield className="size-3.5 text-dawn-blue dark:text-dawn-sky" />
                                        Default audience: {visibilityLabel}
                                    </div>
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
                    </section>

                    <div className="flex items-start gap-3 border border-dawn-blue/20 bg-dawn-blue/5 px-4 py-3 text-sm text-dawn-navy dark:text-dawn-foam">
                        <Info className="mt-0.5 size-4 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                        <p>
                            Officers with private-data permission may still see restricted fields when managing the
                            membership record. Emergency contacts remain officer-only unless explicitly enabled.
                        </p>
                    </div>

                    <form
                        onSubmit={submit}
                        className="space-y-6 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7 lg:p-8"
                    >
                        <PrivacySettingsForm
                            privacy={data}
                            visibilityLevels={visibilityLevels}
                            errors={formErrors}
                            onChange={(next) => setData(next)}
                        />

                        <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                            <Button
                                type="submit"
                                disabled={processing || !isDirty}
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Save className="size-4" />
                                {processing ? 'Saving…' : 'Save privacy settings'}
                            </Button>
                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                            >
                                <Link href={route('members.show', member.id)}>Cancel</Link>
                            </Button>
                            {isDirty && (
                                <span className="text-xs font-medium text-amber-700">Unsaved changes</span>
                            )}
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
