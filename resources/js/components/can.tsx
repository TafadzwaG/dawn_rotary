import { usePermissions } from '@/hooks/use-permissions';
import { type ReactNode } from 'react';

interface CanProps {
    permission?: string;
    role?: string;
    children: ReactNode;
    fallback?: ReactNode;
}

export default function Can({ permission, role, children, fallback = null }: CanProps) {
    const { hasPermission, hasRole } = usePermissions();

    if (permission && !hasPermission(permission)) {
        return fallback;
    }

    if (role && !hasRole(role)) {
        return fallback;
    }

    return children;
}
