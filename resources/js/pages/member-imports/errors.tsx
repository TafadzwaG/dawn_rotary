import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem, type Paginated } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { AlertCircle, ArrowLeft } from 'lucide-react';

interface ImportErrorRow {
    id: number;
    row_number: number;
    official_member_id?: string | null;
    member_name?: string | null;
    error_code?: string | null;
    error_message?: string | null;
    resolution_status?: string | null;
    resolved_at?: string | null;
}

interface MemberImportsErrorsProps {
    importBatch: {
        id: number;
        file_name: string;
    };
    errors: Paginated<ImportErrorRow>;
}

export default function MemberImportsErrors({ importBatch, errors }: MemberImportsErrorsProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: 'Import', href: route('member-imports.create') },
        { title: importBatch.file_name, href: route('member-imports.show', importBatch.id) },
        { title: 'Errors', href: route('member-imports.errors.index', importBatch.id) },
    ];

    const rows = errors.data ?? [];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Import errors — ${importBatch.file_name}`} />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-rose-100 text-rose-700">
                                <AlertCircle className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Import errors
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    {importBatch.file_name}
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">{errors.total} error(s) found</p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            asChild
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link
                                href={route('member-imports.show', importBatch.id)}
                                className="inline-flex items-center gap-2"
                            >
                                <ArrowLeft className="size-4" />
                                Back to batch
                            </Link>
                        </Button>
                    </section>

                    <section className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[720px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 dark:border-white/10 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        <th className="px-5 py-3 font-semibold">Row</th>
                                        <th className="px-5 py-3 font-semibold">Member ID</th>
                                        <th className="px-5 py-3 font-semibold">Name</th>
                                        <th className="px-5 py-3 font-semibold">Error</th>
                                        <th className="px-5 py-3 font-semibold">Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {rows.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-5 py-16 text-center text-dawn-ink/55">
                                                No errors recorded for this batch.
                                            </td>
                                        </tr>
                                    ) : (
                                        rows.map((error) => (
                                            <tr
                                                key={error.id}
                                                className="border-b border-dawn-navy/6 dark:border-white/5 last:border-b-0 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                            >
                                                <td className="px-5 py-4 font-medium text-dawn-navy dark:text-dawn-foam">
                                                    {error.row_number}
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">
                                                    {error.official_member_id ?? '—'}
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">{error.member_name ?? '—'}</td>
                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-rose-700">
                                                        {error.error_code ?? 'Error'}
                                                    </p>
                                                    <p className="text-dawn-ink/60">{error.error_message}</p>
                                                </td>
                                                <td className="px-5 py-4 text-dawn-ink/70">
                                                    {error.resolution_status ?? '—'}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {errors.last_page > 1 && (
                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-5 py-3">
                                <p className="text-sm text-dawn-ink/60">
                                    Page {errors.current_page} of {errors.last_page}
                                </p>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!errors.prev_page_url}
                                        asChild={!!errors.prev_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {errors.prev_page_url ? (
                                            <Link href={errors.prev_page_url} preserveScroll preserveState>
                                                Previous
                                            </Link>
                                        ) : (
                                            <span>Previous</span>
                                        )}
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!errors.next_page_url}
                                        asChild={!!errors.next_page_url}
                                        className="rounded-sm border-dawn-navy/15 dark:border-white/15"
                                    >
                                        {errors.next_page_url ? (
                                            <Link href={errors.next_page_url} preserveScroll preserveState>
                                                Next
                                            </Link>
                                        ) : (
                                            <span>Next</span>
                                        )}
                                    </Button>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </AppLayout>
    );
}
