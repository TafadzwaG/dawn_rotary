import Can from '@/components/can';
import { type ReactNode } from 'react';

interface PermissionGuardProps {
    permission: string;
    children: ReactNode;
    fallback?: ReactNode;
}

export default function PermissionGuard({ permission, children, fallback = null }: PermissionGuardProps) {
    return (
        <Can permission={permission} fallback={fallback}>
            {children}
        </Can>
    );
}
