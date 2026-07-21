import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { AlertTriangle, ArrowLeft, CheckCircle2, FileSpreadsheet } from 'lucide-react';
import { FormEventHandler } from 'react';

interface PreviewRow {
    row_number: number;
    values: Record<string, string | number | null>;
}

interface ImportPreviewData {
    batch_id: number;
    file_name: string;
    headings: string[];
    mapped_columns: Record<string, string | null>;
    sample_rows: PreviewRow[];
    validation_issues_count: number;
    total_rows: number;
}

interface DuplicateActionOption {
    value: string;
    label: string;
}

interface MembersImportPreviewProps {
    preview: ImportPreviewData;
    duplicateActions: DuplicateActionOption[];
}

const COLUMN_LABELS: Record<string, string> = {
    full_name: 'Full name',
    family_listing: 'Family listing',
    home_address: 'Home address',
    organisation: 'Organisation',
    position: 'Position',
    business_address: 'Business address',
    home_phone: 'Home phone',
    office_phone: 'Office phone',
    cell_phone: 'Cell phone',
    text_message: 'Text message',
    fax: 'Fax',
    email: 'Email',
    club: 'Club',
    member_type: 'Member type',
    member_since: 'Member since',
    official_member_id: 'Official member ID',
    birthday: 'Birthday',
    anniversary: 'Anniversary',
    classification: 'Classification',
    occupation: 'Occupation',
    ice_name: 'Emergency contact name',
    ice_address: 'Emergency contact address',
    ice_phone: 'Emergency contact phone',
    privacy: 'Privacy',
};

export default function MembersImportPreview({ preview, duplicateActions }: MembersImportPreviewProps) {
    const breadcrumbs: BreadcrumbItem[] = [
        { title: 'Members', href: route('members.index') },
        { title: 'Import', href: route('member-imports.create') },
        { title: 'Preview', href: route('member-imports.preview') },
    ];

    const mappedFields = Object.entries(preview.mapped_columns).filter(([, heading]) => heading !== null);

    const { data, setData, post, errors, processing } = useForm({
        import_batch_id: preview.batch_id,
        duplicate_action: duplicateActions[2]?.value ?? 'review_manually',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('member-imports.store'));
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Import preview — ${preview.file_name}`} />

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
                                    Import preview
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    {preview.file_name}
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    {preview.total_rows} row(s) detected · {mappedFields.length} column(s) mapped
                                </p>
                            </div>
                        </div>

                        <Button
                            variant="outline"
                            asChild
                            className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam hover:border-dawn-gold hover:bg-dawn-cream dark:hover:bg-white/10"
                        >
                            <Link href={route('member-imports.create')} className="inline-flex items-center gap-2">
                                <ArrowLeft className="size-4" />
                                Upload another file
                            </Link>
                        </Button>
                    </section>

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Total rows
                            </p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                {preview.total_rows}
                            </p>
                        </div>
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Mapped columns
                            </p>
                            <p className="font-display mt-2 text-3xl font-semibold text-dawn-navy dark:text-dawn-foam">
                                {mappedFields.length}
                            </p>
                        </div>
                        <div className="border-l-2 border-rose-300 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3 backdrop-blur-sm">
                            <p className="text-xs font-semibold tracking-[0.14em] text-rose-600 uppercase">
                                Validation issues
                            </p>
                            <p className="font-display mt-2 text-3xl font-semibold text-rose-700">
                                {preview.validation_issues_count}
                            </p>
                        </div>
                    </section>

                    {preview.validation_issues_count > 0 && (
                        <div className="flex items-start gap-3 border border-amber-200 bg-amber-50/80 p-4 text-amber-900">
                            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
                            <p className="text-sm">
                                {preview.validation_issues_count} row(s) have validation issues and will be skipped
                                during import unless corrected in the source file.
                            </p>
                        </div>
                    )}

                    <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7">
                        <h2 className="text-sm font-semibold tracking-[0.12em] text-dawn-blue dark:text-dawn-sky uppercase">
                            Column mapping
                        </h2>
                        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {mappedFields.length === 0 ? (
                                <p className="text-sm text-dawn-ink/60">No columns were automatically mapped.</p>
                            ) : (
                                mappedFields.map(([field, heading]) => (
                                    <div key={field} className="border border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 px-3 py-2">
                                        <p className="text-xs font-semibold text-dawn-ink/50 uppercase">
                                            {COLUMN_LABELS[field] ?? field}
                                        </p>
                                        <p className="mt-1 text-sm font-medium text-dawn-navy dark:text-dawn-foam">{heading}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    <section className="overflow-hidden border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                        <div className="border-b border-dawn-navy/8 dark:border-white/10 px-5 py-4">
                            <h2 className="text-sm font-semibold tracking-[0.12em] text-dawn-blue dark:text-dawn-sky uppercase">
                                Sample rows
                            </h2>
                            <p className="mt-1 text-sm text-dawn-ink/60">First {preview.sample_rows.length} rows</p>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[960px] text-sm">
                                <thead>
                                    <tr className="border-b border-dawn-navy/8 dark:border-white/10 text-left text-xs tracking-[0.12em] text-dawn-ink/50 uppercase">
                                        <th className="px-5 py-3 font-semibold">Row</th>
                                        {mappedFields.map(([field]) => (
                                            <th key={field} className="px-5 py-3 font-semibold">
                                                {COLUMN_LABELS[field] ?? field}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {preview.sample_rows.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={mappedFields.length + 1}
                                                className="px-5 py-16 text-center text-dawn-ink/55"
                                            >
                                                No data rows found in the uploaded file.
                                            </td>
                                        </tr>
                                    ) : (
                                        preview.sample_rows.map((row) => (
                                            <tr
                                                key={row.row_number}
                                                className="border-b border-dawn-navy/6 dark:border-white/5 last:border-b-0 hover:bg-dawn-mist/60 dark:hover:bg-white/5"
                                            >
                                                <td className="px-5 py-4 font-medium text-dawn-navy dark:text-dawn-foam">
                                                    {row.row_number}
                                                </td>
                                                {mappedFields.map(([field]) => (
                                                    <td key={field} className="px-5 py-4 text-dawn-ink/70">
                                                        {row.values[field] ?? '—'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    <form
                        onSubmit={submit}
                        className="max-w-2xl space-y-6 border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)] sm:p-7"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="duplicate_action" className="text-dawn-ink/70">
                                Duplicate handling
                            </Label>
                            <Select
                                value={data.duplicate_action}
                                onValueChange={(value) => setData('duplicate_action', value)}
                            >
                                <SelectTrigger id="duplicate_action" className="rounded-sm border-dawn-navy/15 dark:border-white/15">
                                    <SelectValue placeholder="Choose duplicate action" />
                                </SelectTrigger>
                                <SelectContent>
                                    {duplicateActions.map((action) => (
                                        <SelectItem key={action.value} value={action.value}>
                                            {action.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <InputError message={errors.duplicate_action} />
                            <InputError message={errors.import_batch_id} />
                        </div>

                        <Button
                            type="submit"
                            disabled={processing}
                            className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                        >
                            <CheckCircle2 className="size-4" />
                            Confirm and start import
                        </Button>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
