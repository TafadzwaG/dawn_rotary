import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';
import { Moon, Sun } from 'lucide-react';
import { HTMLAttributes, useEffect, useState } from 'react';

function resolveIsDark(appearance: string): boolean {
    if (appearance === 'dark') {
        return true;
    }

    if (appearance === 'light') {
        return false;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function AppearanceToggle({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();
    const [isDark, setIsDark] = useState(() => resolveIsDark(appearance));

    useEffect(() => {
        setIsDark(resolveIsDark(appearance));

        if (appearance !== 'system') {
            return;
        }

        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => setIsDark(media.matches);
        media.addEventListener('change', onChange);

        return () => media.removeEventListener('change', onChange);
    }, [appearance]);

    const toggle = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    return (
        <div className={className} {...props}>
            <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggle}
                className="size-9 cursor-pointer rounded-sm border-dawn-navy/15 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/15 dark:text-dawn-foam dark:hover:bg-white/10"
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
                {isDark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>
        </div>
    );
}
