import * as React from 'react';
import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { BrandLogo } from '@/shared/components/brand-logo';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';

interface AuthLayoutProps {
    children: React.ReactNode;
}

export function AuthLayout({ children }: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
            {/* Soft diffused yellow atmosphere blended into neutral background */}
            <div
                aria-hidden="true"
                className="ambient-yellow-blend pointer-events-none fixed inset-0 opacity-75"
            />

            <header className="relative z-10 w-full border-b border-border bg-background/80 backdrop-blur-md">
                <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between px-4 sm:px-6">
                    <Button variant="ghost" size="sm" asChild>
                        <Link href="/">
                            <ArrowLeft className="size-4" />
                            <span>Kembali ke Portal Mahasiswa</span>
                        </Link>
                    </Button>
                    <div className="flex items-center gap-2">
                        <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:inline">
                            PANEL INTERNAL
                        </span>
                        <Separator orientation="vertical" className="hidden h-4 sm:block" />
                        <ThemeToggle />
                    </div>
                </div>
            </header>

            <main className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 py-10">
                <div className="w-full max-w-md space-y-6">
                    <div className="flex flex-col items-center text-center">
                        <BrandLogo subtitle="Sistem Pelaporan Bukti Pembayaran" />
                    </div>
                    {children}
                    <p className="text-center font-mono text-[11px] text-muted-foreground">
                        AKSES KHUSUS STAF VERIFIKATOR &amp; BAGIAN KEUANGAN UNSAP
                    </p>
                </div>
            </main>
        </div>
    );
}
