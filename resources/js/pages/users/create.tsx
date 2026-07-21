import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ClubOption, type DistrictOption, type SelectOption } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, UserPlus } from 'lucide-react';
import { FormEventHandler } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Users', href: route('users.index') },
    { title: 'Create', href: route('users.create') },
];

interface UsersCreateProps {
    roles: SelectOption[];
    statuses: SelectOption[];
    clubs: ClubOption[];
    districts: DistrictOption[];
}

export default function UsersCreate({ roles, statuses, clubs, districts }: UsersCreateProps) {
    const { data, setData, post, errors, processing } = useForm({
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        status: statuses[0]?.value ?? 'active',
        club_id: null as number | null,
        district_id: null as number | null,
        roles: [] as string[],
        must_change_password: false as boolean,
    });

    const toggleRole = (roleValue: string, checked: boolean) => {
        setData(
            'roles',
            checked ? [...data.roles, roleValue] : data.roles.filter((role) => role !== roleValue),
        );
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('users.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create user" />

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
                                    Create user
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    Add a new member account
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    Set up credentials, status, and role access
                                </p>
                            </div>
                        </div>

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
                    </section>

                    <form
                        onSubmit={submit}
                        className="space-y-8 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7 lg:p-8"
                    >
                        <div className="grid gap-8 xl:grid-cols-12">
                            <section className="space-y-4 xl:col-span-7">
                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Account details</h2>
                                    <p className="text-sm text-dawn-ink/55">Basic identity and contact information</p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="grid gap-2 md:col-span-2">
                                        <Label htmlFor="name" className="text-dawn-ink/70">
                                            Name
                                        </Label>
                                        <Input
                                            id="name"
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                            required
                                            autoFocus
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.name} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="email" className="text-dawn-ink/70">
                                            Email
                                        </Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            required
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.email} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="phone" className="text-dawn-ink/70">
                                            Phone
                                        </Label>
                                        <Input
                                            id="phone"
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.phone} />
                                    </div>
                                </div>

                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pt-4 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Security</h2>
                                    <p className="text-sm text-dawn-ink/55">Initial password for this account</p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="grid gap-2">
                                        <Label htmlFor="password" className="text-dawn-ink/70">
                                            Password
                                        </Label>
                                        <Input
                                            id="password"
                                            type="password"
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                            required
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.password} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="password_confirmation" className="text-dawn-ink/70">
                                            Confirm password
                                        </Label>
                                        <Input
                                            id="password_confirmation"
                                            type="password"
                                            value={data.password_confirmation}
                                            onChange={(e) => setData('password_confirmation', e.target.value)}
                                            required
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.password_confirmation} />
                                    </div>
                                </div>

                                <div className="flex items-center gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-3 py-3">
                                    <Checkbox
                                        id="must_change_password"
                                        checked={data.must_change_password}
                                        onCheckedChange={(checked) => setData('must_change_password', checked === true)}
                                        className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                    />
                                    <Label htmlFor="must_change_password" className="font-normal text-dawn-ink/80">
                                        Require password change on first login
                                    </Label>
                                </div>
                            </section>

                            <section className="space-y-4 xl:col-span-5">
                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Access & scope</h2>
                                    <p className="text-sm text-dawn-ink/55">Status, organisation, and assigned roles</p>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
                                    <div className="grid gap-2">
                                        <Label htmlFor="status" className="text-dawn-ink/70">
                                            Status
                                        </Label>
                                        <Select value={data.status} onValueChange={(value) => setData('status', value)}>
                                            <SelectTrigger id="status" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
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
                                        <InputError message={errors.status} />
                                    </div>

                                    {clubs.length > 0 && (
                                        <div className="grid gap-2">
                                            <Label htmlFor="club_id" className="text-dawn-ink/70">
                                                Club
                                            </Label>
                                            <Select
                                                value={data.club_id ? String(data.club_id) : 'none'}
                                                onValueChange={(value) =>
                                                    setData('club_id', value === 'none' ? null : Number(value))
                                                }
                                            >
                                                <SelectTrigger id="club_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                                    <SelectValue placeholder="Select club" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    {clubs.map((club) => (
                                                        <SelectItem key={club.id} value={String(club.id)}>
                                                            {club.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.club_id} />
                                        </div>
                                    )}

                                    {districts.length > 0 && (
                                        <div className="grid gap-2">
                                            <Label htmlFor="district_id" className="text-dawn-ink/70">
                                                District
                                            </Label>
                                            <Select
                                                value={data.district_id ? String(data.district_id) : 'none'}
                                                onValueChange={(value) =>
                                                    setData('district_id', value === 'none' ? null : Number(value))
                                                }
                                            >
                                                <SelectTrigger id="district_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                                    <SelectValue placeholder="Select district" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="none">None</SelectItem>
                                                    {districts.map((district) => (
                                                        <SelectItem key={district.id} value={String(district.id)}>
                                                            {district.name}
                                                        </SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <InputError message={errors.district_id} />
                                        </div>
                                    )}
                                </div>

                                <div className="grid gap-3">
                                    <Label className="text-dawn-ink/70">Roles</Label>
                                    <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                                        {roles.map((role) => (
                                            <label
                                                key={role.value}
                                                htmlFor={`role-${role.value}`}
                                                className="flex cursor-pointer items-center gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 px-3 py-2.5 transition hover:border-dawn-blue/30 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                            >
                                                <Checkbox
                                                    id={`role-${role.value}`}
                                                    checked={data.roles.includes(role.value)}
                                                    onCheckedChange={(checked) =>
                                                        toggleRole(role.value, checked === true)
                                                    }
                                                    className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                                />
                                                <span className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">{role.label}</span>
                                            </label>
                                        ))}
                                    </div>
                                    <InputError message={errors.roles} />
                                </div>
                            </section>
                        </div>

                        <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                            >
                                <Save className="size-4" />
                                Create user
                            </Button>
                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                            >
                                <Link href={route('users.index')}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
