import Can from '@/components/can';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type PermissionGroups, type RoleDetail } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, KeyRound, Lock, Save, Shield, Trash2 } from 'lucide-react';
import { FormEventHandler, useMemo } from 'react';

interface RolesEditProps {
    role: RoleDetail;
    permissionGroups: PermissionGroups;
}

function roleLabel(name: string): string {
    return name
        .split('-')
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

function groupLabel(group: string): string {
    return group
        .split(/[-_]/)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');
}

export default function RolesEdit({ role, permissionGroups }: RolesEditProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Roles', href: route('roles.index') },
        { title: role.name, href: route('roles.edit', role.id) },
    ];

    const nameForm = useForm({
        name: role.name,
    });

    const permissionsForm = useForm({
        permissions: role.permissions,
    });

    const selectedCount = permissionsForm.data.permissions.length;
    const totalPermissions = useMemo(
        () => Object.values(permissionGroups).reduce((sum, group) => sum + group.length, 0),
        [permissionGroups],
    );

    const togglePermission = (permissionName: string, checked: boolean) => {
        permissionsForm.setData(
            'permissions',
            checked
                ? [...permissionsForm.data.permissions, permissionName]
                : permissionsForm.data.permissions.filter((name) => name !== permissionName),
        );
    };

    const toggleGroup = (groupPermissions: { name: string }[], checked: boolean) => {
        const names = groupPermissions.map((permission) => permission.name);

        if (checked) {
            permissionsForm.setData('permissions', [...new Set([...permissionsForm.data.permissions, ...names])]);
        } else {
            permissionsForm.setData(
                'permissions',
                permissionsForm.data.permissions.filter((name) => !names.includes(name)),
            );
        }
    };

    const isGroupFullySelected = (groupPermissions: { name: string }[]): boolean => {
        return groupPermissions.every((permission) => permissionsForm.data.permissions.includes(permission.name));
    };

    const isGroupPartiallySelected = (groupPermissions: { name: string }[]): boolean => {
        const selected = groupPermissions.filter((permission) =>
            permissionsForm.data.permissions.includes(permission.name),
        );

        return selected.length > 0 && selected.length < groupPermissions.length;
    };

    const submitName: FormEventHandler = (e) => {
        e.preventDefault();
        nameForm.put(route('roles.update', role.id), { preserveScroll: true });
    };

    const submitPermissions: FormEventHandler = (e) => {
        e.preventDefault();
        permissionsForm.put(route('roles.permissions.sync', role.id), { preserveScroll: true });
    };

    const handleDelete = () => {
        if (window.confirm(`Delete role "${role.name}"? This action cannot be undone.`)) {
            router.delete(route('roles.destroy', role.id));
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Edit ${role.name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                <Shield className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Edit role
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    {roleLabel(role.name)}
                                </h1>
                                <p className="mt-1 font-mono text-sm text-dawn-ink/55">{role.name}</p>
                                {role.is_protected && (
                                    <span className="mt-2 inline-flex items-center gap-1 rounded-sm bg-amber-500/12 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-500/20">
                                        <Lock className="size-3" />
                                        Protected role
                                    </span>
                                )}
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
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <KeyRound className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Selected</p>
                            </div>
                            <p className="mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">{selectedCount}</p>
                            <p className="text-sm text-dawn-ink/55">of {totalPermissions} permissions</p>
                        </div>
                        <div className="border-l-2 border-dawn-blue/40 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <div className="flex items-center gap-2 text-dawn-blue dark:text-dawn-sky">
                                <Shield className="size-4" />
                                <p className="text-xs font-semibold tracking-[0.14em] uppercase">Modules</p>
                            </div>
                            <p className="mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                {Object.keys(permissionGroups).length}
                            </p>
                            <p className="text-sm text-dawn-ink/55">permission groups</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Coverage</p>
                            <p className="mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                {totalPermissions > 0 ? Math.round((selectedCount / totalPermissions) * 100) : 0}%
                            </p>
                            <p className="text-sm text-dawn-ink/55">of catalogue selected</p>
                        </div>
                    </section>

                    <div className="grid gap-6 xl:grid-cols-12">
                        <form
                            onSubmit={submitName}
                            className="space-y-4 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_12px_40px_rgba(11,31,58,0.05)] sm:p-6 xl:col-span-4"
                        >
                            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Role name</h2>
                                <p className="text-sm text-dawn-ink/55">Update the identifier used across the system</p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="name" className="text-dawn-ink/70">
                                    Name
                                </Label>
                                <Input
                                    id="name"
                                    value={nameForm.data.name}
                                    onChange={(e) => nameForm.setData('name', e.target.value)}
                                    required
                                    disabled={role.is_protected}
                                    className="border-dawn-navy/15 bg-white text-dawn-navy placeholder:text-dawn-ink/45 focus-visible:ring-dawn-blue dark:border-white/15 dark:bg-dawn-panel dark:text-dawn-foam dark:placeholder:text-dawn-foam/45"
                                />
                                <InputError message={nameForm.errors.name} />
                            </div>

                            <Button
                                type="submit"
                                disabled={nameForm.processing || role.is_protected}
                                className="rounded-sm bg-dawn-navy text-white hover:bg-dawn-blue"
                            >
                                <Save className="size-4" />
                                Save name
                            </Button>

                            <Can permission="roles.delete">
                                {!role.is_protected && (
                                    <div className="border border-rose-500/25 bg-rose-50/70 p-4">
                                        <h3 className="text-sm font-semibold text-rose-700">Danger zone</h3>
                                        <p className="mt-1 text-sm text-rose-700/70">
                                            Permanently delete this role. Users will lose permissions granted through
                                            it.
                                        </p>
                                        <Button
                                            variant="destructive"
                                            className="mt-3 rounded-sm"
                                            onClick={handleDelete}
                                            type="button"
                                        >
                                            <Trash2 className="size-4" />
                                            Delete role
                                        </Button>
                                    </div>
                                )}
                            </Can>
                        </form>

                        <form
                            onSubmit={submitPermissions}
                            className="space-y-6 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-6 xl:col-span-8"
                        >
                            <div className="border-b border-dawn-navy/8 dark:border-white/10 pb-3">
                                <h2 className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">Permissions</h2>
                                <p className="text-sm text-dawn-ink/55">
                                    Select the abilities this role should grant. Use group checkboxes to select all in a
                                    module.
                                </p>
                            </div>

                            <div className="grid gap-4 lg:grid-cols-2">
                                {Object.entries(permissionGroups).map(([group, permissions]) => (
                                    <div
                                        key={group}
                                        className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/20 dark:bg-white/5"
                                    >
                                        <div className="flex items-center gap-3 border-b border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/50 dark:bg-white/5 px-4 py-3">
                                            <Checkbox
                                                id={`group-${group}`}
                                                checked={isGroupFullySelected(permissions)}
                                                onCheckedChange={(checked) => toggleGroup(permissions, checked === true)}
                                                className={`border-dawn-navy/30 dark:border-white/25 data-[state=checked]:border-dawn-blue data-[state=checked]:bg-dawn-blue ${
                                                    isGroupPartiallySelected(permissions)
                                                        ? 'data-[state=checked]:bg-dawn-blue/60'
                                                        : ''
                                                }`}
                                            />
                                            <Label
                                                htmlFor={`group-${group}`}
                                                className="flex flex-1 items-center justify-between gap-3 font-semibold text-dawn-navy dark:text-dawn-foam"
                                            >
                                                <span>{groupLabel(group)}</span>
                                                <span className="rounded-sm bg-dawn-navy px-2 py-0.5 text-xs font-semibold text-white">
                                                    {permissions.filter((p) =>
                                                        permissionsForm.data.permissions.includes(p.name),
                                                    ).length}
                                                    /{permissions.length}
                                                </span>
                                            </Label>
                                        </div>

                                        <div className="grid gap-px bg-dawn-navy/5">
                                            {permissions.map((permission) => (
                                                <label
                                                    key={permission.name}
                                                    htmlFor={permission.name}
                                                    className="flex cursor-pointer items-start gap-3 bg-white dark:bg-dawn-panel px-4 py-3 transition hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                                >
                                                    <Checkbox
                                                        id={permission.name}
                                                        checked={permissionsForm.data.permissions.includes(
                                                            permission.name,
                                                        )}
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

                            <InputError message={permissionsForm.errors.permissions} />

                            <div className="flex flex-wrap items-center gap-3 border-t border-dawn-navy/8 dark:border-white/10 pt-5">
                                <Button
                                    type="submit"
                                    disabled={permissionsForm.processing}
                                    className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                >
                                    <Save className="size-4" />
                                    Save permissions
                                </Button>
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                                >
                                    <Link href={route('roles.index')}>Cancel</Link>
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
