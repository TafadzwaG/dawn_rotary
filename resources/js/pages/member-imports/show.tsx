import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, FileSpreadsheet } from 'lucide-react';

interface ImportBatchSummary {
    id: number;
    file_name: string;
    status?: string;
    status_label?: string;
    total_rows?: number | null;
    valid_rows?: number | null;
    successful_rows?: number | null;
    failed_rows?: number | null;
    skipped_rows?: number | null;
    updated_rows?: number | null;
    duplicate_rows?: number | null;
    failure_message?: string | null;
    started_at?: string | null;
    completed_at?: string | null;
    importer?: { id: number; name: string } | null;
}

interface MemberImportsShowProps {
    importBatch: ImportBatchSummary;
}

function formatDateTime(value?: string | null): string {
    if (!value) {
        return '—';
    }

    return new Date(value).toLocaleString();
}

export default function MemberImportsShow({ importBatch }: MemberImportsShowProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: 'Import', href: route('member-imports.create') },
        { title: importBatch.file_name, href: route('member-imports.show', importBatch.id) },
    ];

    const stats = [
        { label: 'Total rows', value: importBatch.total_rows },
        { label: 'Valid rows', value: importBatch.valid_rows },
        { label: 'Successful', value: importBatch.successful_rows },
        { label: 'Failed', value: importBatch.failed_rows },
        { label: 'Skipped', value: importBatch.skipped_rows },
        { label: 'Updated', value: importBatch.updated_rows },
        { label: 'Duplicates', value: importBatch.duplicate_rows },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Import — ${importBatch.file_name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                <FileSpreadsheet className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Import batch
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    {importBatch.file_name}
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    Status: {importBatch.status_label ?? importBatch.status ?? 'Unknown'}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {(importBatch.failed_rows ?? 0) > 0 && (
                                <Button
                                    variant="outline"
                                    asChild
                                    className="rounded-sm border-rose-200 text-rose-700 hover:bg-rose-50"
                                >
                                    <Link href={route('member-imports.errors.index', importBatch.id)}>
                                        View errors
                                    </Link>
                                </Button>
                            )}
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
                        </div>
                    </section>

                    {importBatch.failure_message && (
                        <div className="flex items-start gap-3 border border-rose-200 bg-rose-50/80 p-4 text-rose-800">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                            <p className="text-sm">{importBatch.failure_message}</p>
                        </div>
                    )}

                    <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {stats.map((stat) => (
                            <div
                                key={stat.label}
                                className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm"
                            >
                                <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    {stat.label}
                                </p>
                                <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                    {stat.value ?? '—'}
                                </p>
                            </div>
                        ))}
                    </section>

                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7">
                        <div className="grid gap-4 text-sm sm:grid-cols-2">
                            <div>
                                <p className="text-dawn-ink/50">Imported by</p>
                                <p className="font-medium text-dawn-navy dark:text-dawn-foam">{importBatch.importer?.name ?? '—'}</p>
                            </div>
                            <div>
                                <p className="text-dawn-ink/50">Started</p>
                                <p className="font-medium text-dawn-navy dark:text-dawn-foam">{formatDateTime(importBatch.started_at)}</p>
                            </div>
                            <div>
                                <p className="text-dawn-ink/50">Completed</p>
                                <p className="font-medium text-dawn-navy dark:text-dawn-foam">{formatDateTime(importBatch.completed_at)}</p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
