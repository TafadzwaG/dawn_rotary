import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    CheckCircle2,
    FileSpreadsheet,
    FileWarning,
    Upload,
    X,
} from 'lucide-react';
import { FormEventHandler, useCallback, useMemo } from 'react';
import { type FileRejection, useDropzone } from 'react-dropzone';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Members', href: route('members.index') },
    { title: 'Import', href: route('member-imports.create') },
];

const ACCEPTED = {
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    'application/vnd.ms-excel': ['.xls'],
    'text/csv': ['.csv'],
    'application/csv': ['.csv'],
};

const EXPECTED_COLUMNS = [
    'Full Name',
    'Member ID',
    'Email',
    'Cell Phone',
    'Club',
    'Member Type',
    'Member Since',
    'Classification',
    'Home Address',
    'Birthday',
    'Anniversary',
    'ICE Contact Name',
];

function formatBytes(bytes: number): string {
    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function fileExtension(name: string): string {
    const parts = name.split('.');

    return parts.length > 1 ? (parts.at(-1)?.toUpperCase() ?? 'FILE') : 'FILE';
}

export default function MembersImport() {
    const { data, setData, post, errors, processing, progress, clearErrors } = useForm<{
        file: File | null;
    }>({
        file: null,
    });

    const onDrop = useCallback(
        (accepted: File[], rejected: FileRejection[]) => {
            clearErrors('file');

            if (rejected.length > 0) {
                setData('file', null);

                return;
            }

            setData('file', accepted[0] ?? null);
        },
        [clearErrors, setData],
    );

    const { getRootProps, getInputProps, isDragActive, isDragReject, fileRejections, open } = useDropzone({
        onDrop,
        accept: ACCEPTED,
        maxFiles: 1,
        maxSize: 10 * 1024 * 1024,
        multiple: false,
        noClick: true,
        noKeyboard: true,
        disabled: processing,
    });

    const rejectionMessage = useMemo(() => {
        const rejection = fileRejections[0];

        if (!rejection) {
            return null;
        }

        const code = rejection.errors[0]?.code;

        if (code === 'file-too-large') {
            return 'File is too large. Maximum size is 10 MB.';
        }

        if (code === 'file-invalid-type') {
            return 'Unsupported file type. Use .xlsx, .xls, or .csv.';
        }

        return rejection.errors[0]?.message ?? 'This file could not be accepted.';
    }, [fileRejections]);

    const submit: FormEventHandler = (e) => {
        e.preventDefault();

        if (!data.file) {
            return;
        }

        post(route('member-imports.preview'), { forceFormData: true });
    };

    const clearFile = () => {
        setData('file', null);
        clearErrors('file');
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Import members" />

            <div className="relative flex h-full flex-1 flex-col overflow-hidden">
                <div className="dawn-page-wash pointer-events-none absolute inset-0 opacity-90" />

                <div className="relative flex w-full flex-1 flex-col gap-8 overflow-y-auto p-4 md:p-6 lg:p-8">
                    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex size-12 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                <Upload className="size-5" />
                            </div>
                            <div>
                                <p className="text-xs font-semibold tracking-[0.18em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Import members
                                </p>
                                <h1 className="mt-1 text-2xl font-semibold tracking-tight text-dawn-navy dark:text-dawn-foam md:text-3xl">
                                    Upload spreadsheet
                                </h1>
                                <p className="mt-1 text-sm text-dawn-ink/65">
                                    Drop an Excel or CSV file, review the local preview, then map and import rows.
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

                    <section className="grid gap-3 sm:grid-cols-3">
                        <div className="border-l-2 border-dawn-gold bg-white/70 dark:bg-dawn-panel/85 px-4 py-3">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Step 1</p>
                            <p className="mt-1 text-sm font-semibold text-dawn-navy dark:text-dawn-foam">Upload file</p>
                            <p className="mt-1 text-xs text-dawn-ink/55">Drag and drop or browse</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Step 2</p>
                            <p className="mt-1 text-sm font-semibold text-dawn-navy dark:text-dawn-foam">Preview mapping</p>
                            <p className="mt-1 text-xs text-dawn-ink/55">Validate columns and sample rows</p>
                        </div>
                        <div className="border-l-2 border-dawn-navy/20 dark:border-white/20 bg-white/70 dark:bg-dawn-panel/85 px-4 py-3">
                            <p className="text-xs font-semibold tracking-[0.14em] text-dawn-blue dark:text-dawn-sky uppercase">Step 3</p>
                            <p className="mt-1 text-sm font-semibold text-dawn-navy dark:text-dawn-foam">Confirm import</p>
                            <p className="mt-1 text-xs text-dawn-ink/55">Choose duplicate handling</p>
                        </div>
                    </section>

                    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-12">
                        <div className="space-y-6 xl:col-span-7">
                            <div
                                {...getRootProps()}
                                className={[
                                    'relative border border-dashed bg-white/90 dark:bg-dawn-panel/95 p-6 transition sm:p-8',
                                    isDragActive && !isDragReject
                                        ? 'border-dawn-gold bg-dawn-cream/40'
                                        : isDragReject || rejectionMessage
                                          ? 'border-rose-400 bg-rose-50/50'
                                          : 'border-dawn-navy/20 dark:border-white/20 hover:border-dawn-blue/40',
                                    processing ? 'pointer-events-none opacity-60' : 'cursor-pointer',
                                ].join(' ')}
                                onClick={open}
                            >
                                <input {...getInputProps()} />

                                <div className="flex flex-col items-center justify-center gap-4 text-center">
                                    <div className="flex size-14 items-center justify-center rounded-sm bg-dawn-blue text-dawn-gold">
                                        <FileSpreadsheet className="size-6" />
                                    </div>
                                    <div>
                                        <p className="text-base font-semibold text-dawn-navy dark:text-dawn-foam">
                                            {isDragActive
                                                ? isDragReject
                                                    ? 'This file type is not supported'
                                                    : 'Drop spreadsheet to upload'
                                                : 'Drag and drop your spreadsheet here'}
                                        </p>
                                        <p className="mt-1 text-sm text-dawn-ink/60">
                                            or click to browse · .xlsx, .xls, .csv · max 10 MB
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            open();
                                        }}
                                        className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                                    >
                                        Choose file
                                    </Button>
                                </div>
                            </div>

                            <InputError message={errors.file ?? rejectionMessage ?? undefined} />

                            {progress && (
                                <div className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-4">
                                    <div className="mb-2 flex items-center justify-between text-sm text-dawn-navy dark:text-dawn-foam">
                                        <span>Uploading for preview…</span>
                                        <span className="font-semibold">{progress.percentage}%</span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-sm bg-dawn-mist dark:bg-dawn-panel">
                                        <div
                                            className="h-full bg-dawn-gold transition-all"
                                            style={{ width: `${progress.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-wrap items-center gap-3">
                                <Button
                                    type="submit"
                                    disabled={processing || !data.file}
                                    className="rounded-sm bg-dawn-gold font-semibold text-dawn-navy dark:text-dawn-navy hover:bg-[#ffc14d]"
                                >
                                    <Upload className="size-4" />
                                    {processing ? 'Preparing preview…' : 'Continue to preview'}
                                </Button>
                                {data.file && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={clearFile}
                                        disabled={processing}
                                        className="rounded-sm border-dawn-navy/20 dark:border-white/20 text-dawn-navy dark:text-dawn-foam"
                                    >
                                        Clear file
                                    </Button>
                                )}
                            </div>
                        </div>

                        <aside className="space-y-6 xl:col-span-5">
                            <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                                <h2 className="text-sm font-semibold tracking-[0.12em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    File preview
                                </h2>

                                {!data.file ? (
                                    <div className="mt-4 flex items-start gap-3 border border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/40 dark:bg-white/5 px-4 py-4">
                                        <FileWarning className="mt-0.5 size-4 shrink-0 text-dawn-ink/45" />
                                        <div>
                                            <p className="text-sm font-medium text-dawn-navy dark:text-dawn-foam">No file selected</p>
                                            <p className="mt-1 text-sm text-dawn-ink/55">
                                                Drop a workbook to see its name, size and type before uploading.
                                            </p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-4 space-y-4">
                                        <div className="flex items-start gap-3 border border-dawn-navy/10 dark:border-white/10 bg-dawn-mist/30 dark:bg-white/5 px-4 py-4">
                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-sm bg-dawn-blue text-xs font-bold tracking-wide text-dawn-gold">
                                                {fileExtension(data.file.name)}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm font-semibold text-dawn-navy dark:text-dawn-foam">
                                                    {data.file.name}
                                                </p>
                                                <p className="mt-1 text-xs text-dawn-ink/55">
                                                    {formatBytes(data.file.size)}
                                                    {data.file.type ? ` · ${data.file.type}` : ''}
                                                </p>
                                                <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                                                    <CheckCircle2 className="size-3.5" />
                                                    Ready for server preview
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={clearFile}
                                                className="rounded-sm p-1 text-dawn-ink/45 hover:bg-white dark:bg-dawn-panel hover:text-dawn-navy dark:hover:text-dawn-foam dark:text-dawn-foam"
                                                aria-label="Remove file"
                                            >
                                                <X className="size-4" />
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3 text-sm">
                                            <div className="border border-dawn-navy/8 dark:border-white/10 px-3 py-2">
                                                <p className="text-xs text-dawn-ink/50 uppercase">Format</p>
                                                <p className="mt-1 font-medium text-dawn-navy dark:text-dawn-foam">
                                                    {fileExtension(data.file.name)}
                                                </p>
                                            </div>
                                            <div className="border border-dawn-navy/8 dark:border-white/10 px-3 py-2">
                                                <p className="text-xs text-dawn-ink/50 uppercase">Size</p>
                                                <p className="mt-1 font-medium text-dawn-navy dark:text-dawn-foam">
                                                    {formatBytes(data.file.size)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </section>

                            <section className="border border-dawn-navy/10 dark:border-white/10 bg-white/90 dark:bg-dawn-panel/95 p-5 shadow-[0_16px_48px_rgba(11,31,58,0.06)]">
                                <h2 className="text-sm font-semibold tracking-[0.12em] text-dawn-blue dark:text-dawn-sky uppercase">
                                    Expected columns
                                </h2>
                                <p className="mt-2 text-sm text-dawn-ink/60">
                                    Column names are matched flexibly. These are the most useful fields to include.
                                </p>
                                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                                    {EXPECTED_COLUMNS.map((column) => (
                                        <li
                                            key={column}
                                            className="flex items-center gap-2 border border-dawn-navy/8 dark:border-white/10 bg-dawn-mist/25 dark:bg-white/5 px-3 py-2 text-sm text-dawn-navy dark:text-dawn-foam"
                                        >
                                            <span className="size-1.5 shrink-0 rounded-full bg-dawn-gold" />
                                            {column}
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        </aside>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
