import * as React from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    BookOpenCheck,
    FilePlus2,
    Home,
    Lock,
    LogIn,
    Menu,
    SearchCheck,
    ShieldCheck,
} from 'lucide-react';
import { BrandLogo } from '@/shared/components/brand-logo';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/shared/ui/sheet';
import { BjbGuideDialog } from '@/features/student-portal/components/bjb-guide-dialog';
import { cn } from '@/shared/lib/cn';
import type { SharedPageProps } from '@/shared/types/domain';

export type PublicNavKey = 'home' | 'lapor' | 'lacak';

interface PublicLayoutProps {
    activeNav?: PublicNavKey;
    children:
        | React.ReactNode
        | ((helpers: { openGuide: () => void }) => React.ReactNode);
}

export function PublicLayout({ activeNav = 'home', children }: PublicLayoutProps) {
    const { auth, activePeriod } = usePage<SharedPageProps>().props;
    const [guideOpen, setGuideOpen] = React.useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

    const openGuide = React.useCallback(() => setGuideOpen(true), []);

    const navItems: Array<{
        key: PublicNavKey;
        label: string;
        href: string;
        icon: typeof Home;
    }> = [
        { key: 'home', label: 'Beranda', href: '/', icon: Home },
        { key: 'lapor', label: 'Lapor Pembayaran', href: '/lapor', icon: FilePlus2 },
        { key: 'lacak', label: 'Cek Status', href: '/cek-status', icon: SearchCheck },
    ];

    return (
        <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
            {/* Top Sticky Architectural Header */}
            <header className="no-print sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md">
                <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="focus:outline-none">
                            <BrandLogo subtitle="Universitas Sebelas April" hideSubtitleOnMobile />
                        </Link>

                        <Separator orientation="vertical" className="hidden h-5 bg-foreground/20 md:block" />

                        <nav className="hidden items-center gap-5 md:flex">
                            {navItems.map((item) => {
                                const isActive = activeNav === item.key;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        className={cn(
                                            'relative py-5 text-sm transition-colors',
                                            isActive
                                                ? 'font-medium text-foreground'
                                                : 'text-muted-foreground hover:text-foreground'
                                        )}
                                    >
                                        <span>{item.label}</span>
                                        {isActive && (
                                            <span className="absolute inset-x-0 bottom-0 h-[1.5px] bg-foreground" />
                                        )}
                                    </Link>
                                );
                            })}
                            <button
                                type="button"
                                onClick={openGuide}
                                className="cursor-pointer py-5 text-sm text-muted-foreground transition-colors hover:text-foreground"
                            >
                                Panduan Slip
                            </button>
                        </nav>
                    </div>

                    <div className="flex items-center gap-2">
                        {activePeriod && (
                            <Badge
                                variant="outline"
                                className={cn(
                                    'hidden gap-1.5 font-mono text-[11px] sm:inline-flex',
                                    activePeriod.is_open_for_submission
                                        ? 'border-yellow-deep/30 bg-yellow-muted/60 text-yellow-ink'
                                        : 'border-destructive/30 bg-destructive/[0.07] text-destructive'
                                )}
                            >
                                {activePeriod.is_open_for_submission ? (
                                    <span className="size-1.5 rounded-full bg-yellow-deep" />
                                ) : (
                                    <Lock className="size-3" />
                                )}
                                <span>
                                    {activePeriod.name} •{' '}
                                    {activePeriod.is_open_for_submission ? 'Buka' : 'Ditutup'}
                                </span>
                            </Badge>
                        )}

                        <ThemeToggle />

                        <Separator orientation="vertical" className="h-4 bg-foreground/20" />

                        {auth.user ? (
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href="/verifikasi">
                                    <ShieldCheck className="size-4" />
                                    <span>Panel Petugas</span>
                                </Link>
                            </Button>
                        ) : (
                            <Button
                                variant="outline"
                                size="sm"
                                asChild
                                className="hidden sm:inline-flex"
                            >
                                <Link href="/login">
                                    <LogIn className="size-4" />
                                    <span>Petugas</span>
                                </Link>
                            </Button>
                        )}

                        <Separator
                            orientation="vertical"
                            className="hidden h-4 bg-foreground/20 sm:block md:hidden"
                        />

                        {/* Mobile Menu Trigger */}
                        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-muted-foreground hover:text-foreground md:hidden"
                                    aria-label="Menu navigasi"
                                >
                                    <Menu className="size-4" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-72 p-0">
                                <SheetHeader className="border-b p-5 text-left">
                                    <SheetTitle>
                                        <BrandLogo subtitle="" />
                                    </SheetTitle>
                                    <SheetDescription className="sr-only">
                                        Navigasi portal pelaporan bukti pembayaran SIPABU
                                    </SheetDescription>
                                </SheetHeader>
                                <div className="flex flex-col gap-1 p-4">
                                    {activePeriod && (
                                        <div className="mb-3 rounded-md border border-border bg-yellow-muted/40 px-3 py-2 text-xs">
                                            <div className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                                Periode Aktif
                                            </div>
                                            <div className="mt-0.5 font-medium text-foreground">
                                                {activePeriod.name} (
                                                {activePeriod.is_open_for_submission
                                                    ? 'Dibuka'
                                                    : 'Ditutup'}
                                                )
                                            </div>
                                        </div>
                                    )}
                                    {navItems.map((item) => {
                                        const Icon = item.icon;
                                        return (
                                            <Button
                                                key={item.key}
                                                variant={activeNav === item.key ? 'secondary' : 'ghost'}
                                                className="justify-start"
                                                asChild
                                                onClick={() => setMobileMenuOpen(false)}
                                            >
                                                <Link href={item.href}>
                                                    <Icon className="size-4" />
                                                    <span>{item.label}</span>
                                                </Link>
                                            </Button>
                                        );
                                    })}
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        className="justify-start"
                                        onClick={() => {
                                            setMobileMenuOpen(false);
                                            openGuide();
                                        }}
                                    >
                                        <BookOpenCheck className="size-4" />
                                        <span>Panduan Foto Slip BJB</span>
                                    </Button>

                                    <Separator className="my-2" />

                                    <Button variant="outline" className="justify-start" asChild>
                                        <Link href={auth.user ? '/verifikasi' : '/login'}>
                                            {auth.user ? (
                                                <>
                                                    <ShieldCheck className="size-4" />
                                                    <span>Buka Panel Petugas</span>
                                                </>
                                            ) : (
                                                <>
                                                    <LogIn className="size-4" />
                                                    <span>Login Petugas Keuangan</span>
                                                </>
                                            )}
                                        </Link>
                                    </Button>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 pb-24 sm:px-6 sm:py-10 md:pb-14">
                {typeof children === 'function' ? children({ openGuide }) : children}
            </main>

            {/* Institutional Hairline Footer */}
            <footer className="no-print hidden border-t border-border bg-background md:block">
                <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-5 text-xs text-muted-foreground sm:flex-row">
                    <div className="font-mono text-[11px] tracking-wide">
                        <span className="font-semibold text-foreground">SIPABU UNSAP</span> — BAGIAN
                        KEUANGAN UNIVERSITAS SEBELAS APRIL
                    </div>
                    <div className="flex items-center gap-5">
                        <span className="font-mono text-[11px]">
                            BANK BJB • TELLER / BJB DIGI / ATM / TRANSFER
                        </span>
                        <button
                            type="button"
                            onClick={openGuide}
                            className="cursor-pointer font-medium text-foreground underline-offset-4 hover:underline"
                        >
                            Panduan Slip
                        </button>
                    </div>
                </div>
            </footer>

            {/* Mobile Bottom Navigation Bar */}
            <nav className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-background/95 px-2 py-1.5 backdrop-blur-md md:hidden">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeNav === item.key;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={cn(
                                'flex flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium transition-colors',
                                isActive
                                    ? 'text-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                            )}
                        >
                            <Icon className={cn('size-4', isActive && 'text-yellow-deep')} />
                            <span>
                                {item.key === 'lapor'
                                    ? 'Lapor'
                                    : item.key === 'lacak'
                                      ? 'Cek Status'
                                      : 'Beranda'}
                            </span>
                        </Link>
                    );
                })}
                <button
                    type="button"
                    onClick={openGuide}
                    className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md py-1.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                    <BookOpenCheck className="size-4" />
                    <span>Panduan</span>
                </button>
            </nav>

            <BjbGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
        </div>
    );
}
