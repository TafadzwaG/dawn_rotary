import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type DistrictDetail, type SelectOption } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { FormEventHandler } from 'react';

interface DistrictsEditProps {
    district: DistrictDetail;
    statuses: SelectOption[];
}

export default function DistrictsEdit({ district, statuses }: DistrictsEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Districts', href: route('districts.index') },
        { title: district.name, href: route('districts.show', district.id) },
        { title: 'Edit', href: route('districts.edit', district.id) },
    ];

    const { data, setData, put, errors, processing } = useForm({
        name: district.name,
        code: district.code,
        description: district.description ?? '',
        status: district.status,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(route('districts.update', district.id));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${district.name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">Edit district</p>
                            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                {district.name}
                            </h1>
                            <p className="mt-1 text-sm text-dawn-ink/65">Code: {district.code}</p>
                        </div>

                        <Button
                            variant="outline"
                            asChild
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link href={route('districts.show', district.id)} className="inline-flex items-center gap-2">
                                <ArrowLeft className="size-4" />
                                Back to district
                            </Link>
                        </Button>
                    </section>

                    <form
                        onSubmit={submit}
                        className="space-y-8 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7 lg:p-8"
                    >
                        <div className="grid gap-6 md:grid-cols-2">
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

                            <div className="grid gap-2 md:col-span-2">
                                <Label htmlFor="description" className="text-dawn-ink/70">
                                    Description
                                </Label>
                                <textarea
                                    id="description"
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={4}
                                    className="border-dawn-navy/15 dark:border-white/15 flex min-h-[80px] w-full rounded-md border bg-white dark:bg-dawn-panel text-dawn-navy dark:text-dawn-foam px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-dawn-blue focus-visible:outline-none"
                                />
                                <InputError message={errors.description} />
                            </div>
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
                                <Link href={route('districts.show', district.id)}>Cancel</Link>
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
