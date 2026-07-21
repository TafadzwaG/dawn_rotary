import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useAppearance } from '@/hooks/use-appearance';
import { Monitor, Moon, Sun } from 'lucide-react';
import { HTMLAttributes } from 'react';

export function AppearanceToggleDropdown({ className = '', ...props }: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const getCurrentIcon = () => {
        switch (appearance) {
            case 'dark':
                return <Moon className="size-4" />;
            case 'light':
                return <Sun className="size-4" />;
            default:
                return <Monitor className="size-4" />;
        }
    };

    return (
        <div className={className} {...props}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant="outline"
                        size="icon"
                        className="size-9 rounded-sm border-dawn-navy/15 text-dawn-navy hover:border-dawn-gold hover:bg-dawn-cream dark:border-white/15 dark:text-dawn-foam dark:hover:bg-white/10"
                        title="Toggle theme"
                    >
                        {getCurrentIcon()}
                        <span className="sr-only">Toggle theme</span>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-36">
                    <DropdownMenuItem onClick={() => updateAppearance('light')} className="gap-2">
                        <Sun className="size-4" />
                        Light
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateAppearance('dark')} className="gap-2">
                        <Moon className="size-4" />
                        Dark
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => updateAppearance('system')} className="gap-2">
                        <Monitor className="size-4" />
                        System
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

export default AppearanceToggleDropdown;
