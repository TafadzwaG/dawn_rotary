import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ShieldX } from 'lucide-react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Forbidden',
        href: '#',
    },
];

export default function Forbidden() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Forbidden" />

            <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
                <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                    <ShieldX className="size-8" />
                </div>

                <div className="max-w-md space-y-2">
                    <h1 className="text-2xl font-semibold tracking-tight">403 — Forbidden</h1>
                    <p className="text-muted-foreground text-sm">
                        You do not have permission to access this page. Contact an administrator if you believe this is
                        an error.
                    </p>
                </div>

                <Button asChild>
                    <Link href={route('dashboard')}>Back to dashboard</Link>
                </Button>
            </div>
        </AppLayout>
    );
}
