import { type SharedData } from '@/types';
import { usePage } from '@inertiajs/react';
import { useCallback, useMemo } from 'react';

export function usePermissions() {
    const { auth } = usePage<SharedData>().props;
    const user = auth.user;

    const permissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);
    const roles = useMemo(() => user?.roles ?? [], [user?.roles]);

    const hasPermission = useCallback(
        (name: string): boolean => {
            if (!user) {
                return false;
            }

            return permissions.includes(name);
        },
        [permissions, user],
    );

    const hasAnyPermission = useCallback(
        (...names: string[]): boolean => {
            if (!user) {
                return false;
            }

            return names.some((name) => permissions.includes(name));
        },
        [permissions, user],
    );

    const hasRole = useCallback(
        (name: string): boolean => {
            if (!user) {
                return false;
            }

            return roles.includes(name);
        },
        [roles, user],
    );

    const hasAnyRole = useCallback(
        (...names: string[]): boolean => {
            if (!user) {
                return false;
            }

            return names.some((name) => roles.includes(name));
        },
        [roles, user],
    );

    return {
        user,
        permissions,
        roles,
        hasPermission,
        hasAnyPermission,
        hasRole,
        hasAnyRole,
    };
}
