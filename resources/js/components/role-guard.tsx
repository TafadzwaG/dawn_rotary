import Can from '@/components/can';
import { type ReactNode } from 'react';

interface RoleGuardProps {
    role: string;
    children: ReactNode;
    fallback?: ReactNode;
}

export default function RoleGuard({ role, children, fallback = null }: RoleGuardProps) {
    return (
        <Can role={role} fallback={fallback}>
            {children}
        </Can>
    );
}
