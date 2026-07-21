import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type ClubDetail, type DistrictOption, type SelectOption } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEventHandler } from 'react';

interface ClubsEditProps {
    club: ClubDetail;
    statuses: SelectOption[];
    districts: DistrictOption[];
}

export default function ClubsEdit({ club, statuses, districts }: ClubsEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Clubs', href: route('clubs.index') },
        { title: club.name, href: route('clubs.show', club.id) },
        { title: 'Edit', href: route('clubs.edit', club.id) },
    ];

    const { data, setData, put, errors, processing } = useForm({
        district_id: club.district_id,
        name: club.name,
        code: club.code,
        email: club.email ?? '',
        phone: club.phone ?? '',
        address: club.address ?? '',
        city: club.city ?? '',
        country: club.country ?? '',
        status: club.status,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('clubs.update', club.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${club.name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">Edit club</p>
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                {club.name}
                            </h1>
                            <p className="mt-1 text-sm text-dawn-ink/65">{club.district?.name ?? 'No district'}</p>
                        </div>

                        <Button
                            variant="outline"
                            asChild
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link href={route('clubs.show', club.id)} className="inline-flex items-center gap-2">
                                <ArrowLeft className="size-4" />
                                Back to club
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
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Club details</h2>
                                    <p className="text-sm text-dawn-ink/55">Identity and contact information</p>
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
                                        <Label htmlFor="code" className="text-dawn-ink/70">
                                            Code
                                        </Label>
                                        <Input
                                            id="code"
                                            value={data.code}
                                            onChange={(e) => setData('code', e.target.value)}
                                            required
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.code} />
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

                                    <div className="grid gap-2 md:col-span-2">
                                        <Label htmlFor="address" className="text-dawn-ink/70">
                                            Address
                                        </Label>
                                        <Input
                                            id="address"
                                            value={data.address}
                                            onChange={(e) => setData('address', e.target.value)}
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.address} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="city" className="text-dawn-ink/70">
                                            City
                                        </Label>
                                        <Input
                                            id="city"
                                            value={data.city}
                                            onChange={(e) => setData('city', e.target.value)}
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.city} />
                                    </div>

                                    <div className="grid gap-2">
                                        <Label htmlFor="country" className="text-dawn-ink/70">
                                            Country
                                        </Label>
                                        <Input
                                            id="country"
                                            value={data.country}
                                            onChange={(e) => setData('country', e.target.value)}
                                            className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                        />
                                        <InputError message={errors.country} />
                                    </div>
                                </div>
                            </section>

                            <section className="space-y-4 xl:col-span-5">
                                <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                    <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Organisation</h2>
                                    <p className="text-sm text-dawn-ink/55">District assignment and status</p>
                                </div>

                                <div className="grid gap-4">
                                    <div className="grid gap-2">
                                        <Label htmlFor="district_id" className="text-dawn-ink/70">
                                            District
                                        </Label>
                                        <Select
                                            value={String(data.district_id)}
                                            onValueChange={(value) => setData('district_id', Number(value))}
                                        >
                                            <SelectTrigger id="district_id" className="border-dawn-navy/15 dark:border-white/15 bg-white dark:bg-dawn-panel">
                                                <SelectValue placeholder="Select district" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {districts.map((district) => (
                                                    <SelectItem key={district.id} value={String(district.id)}>
                                                        {district.name}
                                                        {district.code ? ` (${district.code})` : ''}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <InputError message={errors.district_id} />
                                    </div>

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
                                Save changes
                            </Button>
                            <Button variant="outline" asChild className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam">
                                <Link href={route('clubs.show', club.id)}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
