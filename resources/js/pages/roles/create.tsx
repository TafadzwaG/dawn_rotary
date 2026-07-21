import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PermissionGroups } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Info, KeyRound, Save, Shield } from 'lucide-react';
import { FormEventHandler, useMemo } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Roles', href: route('roles.index') },
    { title: 'Create', href: route('roles.create') },
];

interface RolesCreateProps {
    permissionGroups: PermissionGroups;
}

function groupLabel(group: string): string {
    return group
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function slugPreview(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default function RolesCreate({ permissionGroups = {} }: RolesCreateProps) {
    const { data, setData, post, errors, processing } = useForm({
        name: '',
        permissions: [] as string[],
    });

    const totalPermissions = useMemo(
        () => Object.values(permissionGroups).reduce((sum, group) => sum + group.length, 0),
        [permissionGroups],
    );

    const selectedCount = data.permissions.length;
    const suggestedSlug = slugPreview(data.name);
    const moduleCount = Object.keys(permissionGroups).length;

    const togglePermission = (permissionName: string, checked: boolean) => {
        setData(
            'permissions',
            checked
                ? [...data.permissions, permissionName]
                : data.permissions.filter((name) => name !== permissionName),
        );
    };

    const toggleGroup = (groupPermissions: { name: string }[], checked: boolean) => {
        const names = groupPermissions.map((permission) => permission.name);

        if (checked) {
            setData('permissions', [...new Set([...data.permissions, ...names])]);
        } else {
            setData(
                'permissions',
                data.permissions.filter((name) => !names.includes(name)),
            );
        }
    };

    const isGroupFullySelected = (groupPermissions: { name: string }[]): boolean => {
        return groupPermissions.every((permission) => data.permissions.includes(permission.name));
    };

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('roles.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Create role" />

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
                                        <KeyRound className="size-3.5" />
                                        Create role
                                    </p>
                                    <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                        New access role
                                    </h1>
                                    <p className="mt-1 text-sm text-dawn-ink/65">
                                        Define a unique role slug and optionally assign permissions before saving.
                                    </p>
                                </div>
                            </div>

                            <Button
                                variant="outline"
                                asChild
                                className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                            >
                                <Link href={route('roles.index')} className="inline-flex items-center gap-2">
                                    <ArrowLeft className="size-4" />
                                    Back to roles
                                </Link>
                            </Button>
                        </div>

                        <div className="mt-6 grid gap-3 sm:grid-cols-3">
                            <div className="border-l-2 border-dawn-gold bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Selected
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{selectedCount}</p>
                                <p className="text-xs text-dawn-ink/55">of {totalPermissions} permissions</p>
                            </div>
                            <div className="border-l-2 border-dawn-blue bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Modules
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">{moduleCount}</p>
                                <p className="text-xs text-dawn-ink/55">permission groups</p>
                            </div>
                            <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-dawn-mist/40 dark:bg-white/5 px-4 py-3">
                                <p className="text-[11px] font-semibold tracking-[0.12em] text-dawn-ink/50 uppercase">
                                    Coverage
                                </p>
                                <p className="mt-1 text-2xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                    {totalPermissions > 0 ? Math.round((selectedCount / totalPermissions) * 100) : 0}%
                                </p>
                                <p className="text-xs text-dawn-ink/55">of catalogue selected</p>
                            </div>
                        </div>
                    </section>

                    <div className="flex items-start gap-3 border border-dawn-blue/20 bg-dawn-blue/5 px-4 py-3 text-sm text-dawn-navy dark:text-dawn-foam">
                        <Info className="mt-0.5 size-4 shrink-0 text-dawn-blue dark:text-dawn-sky" />
                        <p>
                            Role names must use lowercase letters, numbers, and hyphens only (for example{' '}
                            <span className="font-mono text-dawn-blue dark:text-dawn-sky">club-officer</span>). You can refine permissions
                            again after creation.
                        </p>
                    </div>

                    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-12">
                        <section className="space-y-5 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-4">
                            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Role identity</h2>
                                <p className="text-sm text-dawn-ink/55">Choose a stable system identifier</p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="name" className="text-dawn-ink/70">
                                    Role name
                                </Label>
                                <Input
                                    id="name"
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                    required
                                    autoFocus
                                    placeholder="e.g. club-officer"
                                    className="border-dawn-navy/15 bg-white font-mono text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={errors.name} />
                                <p className="text-xs text-dawn-ink/50">
                                    Preview:{' '}
                                    <span className="font-mono text-dawn-navy dark:text-dawn-foam">
                                        {suggestedSlug || 'role-name'}
                                    </span>
                                </p>
                            </div>

                            <div className="border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/35 dark:bg-white/5 px-4 py-3">
                                <p className="text-xs font-semibold tracking-[0.12em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    After create
                                </p>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    You will be taken to the role editor to review permissions and make further changes.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                >
                                    <Save className="size-4" />
                                    {processing ? 'Creating…' : 'Create role'}
                                </Button>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                                >
                                    <Link href={route('roles.index')}>Cancel</Link>
                                </Button>
                            </div>
                        </section>

                        <section className="space-y-5 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6 xl:col-span-8">
                            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Initial permissions</h2>
                                <p className="text-sm text-dawn-ink/55">
                                    Optional — select abilities to grant immediately, or leave empty and assign later.
                                </p>
                            </div>

                            <InputError message={errors.permissions} />

                            <div className="grid gap-4 lg:grid-cols-2">
                                {Object.entries(permissionGroups).map(([group, permissions]) => (
                                    <div
                                        key={group}
                                        className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/20 dark:bg-white/5"
                                    >
                                        <div className="flex items-center gap-3 border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-4 py-3">
                                            <Checkbox
                                                id={`create-group-${group}`}
                                                checked={isGroupFullySelected(permissions)}
                                                onCheckedChange={(checked) =>
                                                    toggleGroup(permissions, checked === true)
                                                }
                                                className="border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                            />
                                            <Label
                                                htmlFor={`create-group-${group}`}
                                                className="flex flex-1 cursor-pointer items-center justify-between gap-3 font-semibold text-dawn-navy dark:text-dawn-foam"
                                            >
                                                <span>{groupLabel(group)}</span>
                                                <span className="rounded-sm bg-dawn-blue px-2 py-0.5 text-xs font-semibold text-white">
                                                    {
                                                        permissions.filter((permission) =>
                                                            data.permissions.includes(permission.name),
                                                        ).length
                                                    }
                                                    /{permissions.length}
                                                </span>
                                            </Label>
                                        </div>

                                        <div className="grid gap-px bg-dawn-navy/5">
                                            {permissions.map((permission) => (
                                                <label
                                                    key={permission.name}
                                                    htmlFor={`create-${permission.name}`}
                                                    className="flex cursor-pointer items-start gap-3 bg-white dark:bg-dawn-panel px-4 py-3 transition hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                                >
                                                    <Checkbox
                                                        id={`create-${permission.name}`}
                                                        checked={data.permissions.includes(permission.name)}
                                                        onCheckedChange={(checked) =>
                                                            togglePermission(permission.name, checked === true)
                                                        }
                                                        className="mt-0.5 border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue"
                                                    />
                                                    <span className="min-w-0">
                                                        <span className="block text-sm font-medium text-dawn-navy dark:text-dawn-foam">
                                                            {permission.label}
                                                        </span>
                                                        <span className="mt-0.5 block font-mono text-xs text-dawn-blue dark:text-dawn-sky/75">
                                                            {permission.name}
                                                        </span>
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
