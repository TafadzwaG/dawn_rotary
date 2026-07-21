interface MemberStatusBadgeProps {
    status: string;
    label?: string;
}

function statusClasses(status: string): string {
    switch (status) {
        case 'active':
            return 'bg-emerald-500/12 text-emerald-700 ring-emerald-500/20 dark:text-emerald-300';
        case 'honorary':
            return 'bg-sky-500/12 text-sky-800 ring-sky-500/20 dark:text-sky-300';
        case 'inactive':
            return 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300';
        case 'suspended':
            return 'bg-rose-500/12 text-rose-700 ring-rose-500/20 dark:text-rose-300';
        case 'transferred':
            return 'bg-indigo-500/12 text-indigo-800 ring-indigo-500/20 dark:text-indigo-300';
        case 'deceased':
            return 'bg-zinc-500/12 text-zinc-700 ring-zinc-500/20 dark:text-zinc-300';
        case 'archived':
            return 'bg-amber-500/12 text-amber-800 ring-amber-500/20 dark:text-amber-300';
        default:
            return 'bg-slate-500/10 text-slate-600 ring-slate-500/15 dark:text-slate-300';
    }
}

export default function MemberStatusBadge({ status, label }: MemberStatusBadgeProps) {
    return (
        <span
            className={`inline-flex rounded-sm px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClasses(status)}`}
        >
            {label ?? status}
        </span>
    );
}
