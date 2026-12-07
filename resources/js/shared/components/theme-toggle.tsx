import { Laptop, Moon, Sun } from 'lucide-react';
import { useTheme } from '@/shared/components/theme-provider';
import { Button } from '@/shared/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';

export function ThemeToggle() {
    const { setTheme, theme } = useTheme();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="text-muted-foreground hover:text-foreground"
                    aria-label="Ganti tema tampilan"
                >
                    <Sun className="size-4 scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                    <Moon className="absolute size-4 scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-36">
                <DropdownMenuItem onClick={() => setTheme('light')} className="gap-2">
                    <Sun className="size-4" />
                    <span>Terang</span>
                    {theme === 'light' && <span className="ml-auto text-xs text-primary">•</span>}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('dark')} className="gap-2">
                    <Moon className="size-4" />
                    <span>Gelap</span>
                    {theme === 'dark' && <span className="ml-auto text-xs text-primary">•</span>}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setTheme('system')} className="gap-2">
                    <Laptop className="size-4" />
                    <span>Sistem</span>
                    {theme === 'system' && <span className="ml-auto text-xs text-primary">•</span>}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
