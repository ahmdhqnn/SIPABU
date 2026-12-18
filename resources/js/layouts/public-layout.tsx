import * as React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { BookOpenCheck, FilePlus2, Home, Menu, SearchCheck } from 'lucide-react';
import { BrandLogo } from '@/shared/components/brand-logo';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/ui/sheet';
import { PaymentGuideDialog } from '@/features/student-portal/components/payment-guide-dialog';
import type { SharedPageProps } from '@/shared/types/domain';

export type PublicNavKey = 'home' | 'lapor' | 'lacak';
interface PublicLayoutProps {
    activeNav?: PublicNavKey;
    children: React.ReactNode | ((helpers: { openGuide: () => void }) => React.ReactNode);
}
const navItems = [
    { key: 'home', label: 'Beranda', href: '/', icon: Home },
    { key: 'lapor', label: 'Lapor Pembayaran', href: '/lapor', icon: FilePlus2 },
    { key: 'lacak', label: 'Cek Status', href: '/cek-status', icon: SearchCheck },
];
export function PublicLayout({ activeNav = 'home', children }: PublicLayoutProps) {
    const { activePeriod } = usePage<SharedPageProps>().props;
    const [guideOpen, setGuideOpen] = React.useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    const openGuide = () => setGuideOpen(true);
    return (
        <div className="flex min-h-dvh flex-col bg-background">
            <header className="no-print sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
                <div className="mx-auto grid h-18 max-w-7xl grid-cols-[1fr_auto] items-center gap-4 px-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr]">
                    <Link href="/" className="w-fit rounded-md focus-visible:outline-2 focus-visible:outline-ring">
                        <BrandLogo subtitle="Portal Mahasiswa" hideSubtitleOnMobile />
                    </Link>
                    <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
                        {navItems.map(item => <Link key={item.key} href={item.href} aria-current={activeNav === item.key ? 'page' : undefined}
                            className="portal-nav-effect px-3 py-3 text-sm">
                            {item.label}
                        </Link>)}
                        <Button variant="ghost" type="button" onClick={openGuide} className="portal-nav-effect h-auto cursor-pointer px-3 py-3 text-sm">Panduan Pembayaran</Button>
                    </nav>
                    <div className="flex items-center justify-end gap-2">
                        <ThemeToggle />
                        <span aria-hidden="true" className="h-5 w-px bg-border lg:hidden" />
                        <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                            <SheetTrigger asChild><Button variant="ghost" size="icon" className="portal-nav-effect lg:hidden" aria-label="Buka navigasi"><Menu /></Button></SheetTrigger>
                            <SheetContent className="w-80">
                                <SheetHeader><SheetTitle>Portal Mahasiswa</SheetTitle><SheetDescription>Layanan pelaporan pembayaran UNSAP.</SheetDescription></SheetHeader>
                                <nav aria-label="Navigasi seluler" className="space-y-1 p-4">
                                    {navItems.map(item => <Link key={item.key} href={item.href} onClick={() => setMobileMenuOpen(false)} aria-current={activeNav === item.key ? 'page' : undefined}
                                        className="portal-nav-effect flex items-center gap-3 px-3 py-3 text-sm">
                                        <item.icon className="size-4" />{item.label}
                                    </Link>)}
                                    <Button variant="ghost" type="button" className="portal-nav-effect h-auto flex w-full justify-start items-center gap-3 px-3 py-3 text-left text-sm" onClick={() => { setMobileMenuOpen(false); openGuide(); }}><BookOpenCheck className="size-4" />Panduan Pembayaran</Button>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
                {activePeriod && <div className="border-t bg-muted/30 px-4 py-2 text-center text-xs text-muted-foreground">
                    Periode {activePeriod.name}<Badge variant="outline" className="ml-2">{activePeriod.is_open_for_submission ? 'Pelaporan dibuka' : 'Pelaporan ditutup'}</Badge>
                </div>}
            </header>
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:pb-8">
                {typeof children === 'function' ? children({ openGuide }) : children}
            </main>
            <footer className="no-print border-t bg-muted/20 pb-20 lg:pb-0">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 text-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div><p className="font-medium">SIGAP · Universitas Sebelas April</p><p className="mt-1 text-xs text-muted-foreground">Pelaporan pembayaran mahasiswa dan calon mahasiswa</p></div>
                    <Button variant="ghost" className="portal-nav-effect h-auto justify-start px-3 py-2" onClick={openGuide}>Panduan Pembayaran</Button>
                </div>
            </footer>
            <nav aria-label="Navigasi bawah" className="no-print fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-border bg-background/95 px-2 pb-[max(env(safe-area-inset-bottom),0.375rem)] pt-1.5 backdrop-blur-md lg:hidden">
                {navItems.map(item => { const Icon = item.icon; const selected = activeNav === item.key; return <Link key={item.key} href={item.href} aria-current={selected ? 'page' : undefined}
                    className="portal-nav-effect h-auto flex min-h-12 flex-col items-center justify-center gap-1 px-1 text-[11px]">
                    <Icon className="size-4" /><span>{item.key === 'lapor' ? 'Lapor' : item.label}</span>
                </Link>; })}
                <Button variant="ghost" type="button" onClick={openGuide} className="portal-nav-effect h-auto flex min-h-12 cursor-pointer flex-col items-center justify-center gap-1 px-1 text-[11px]"><BookOpenCheck className="size-4" /><span>Panduan</span></Button>
            </nav>
            <PaymentGuideDialog open={guideOpen} onOpenChange={setGuideOpen} />
        </div>
    );
}
