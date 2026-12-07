import * as React from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ChevronsUpDown,
    ClipboardCheck,
    Database,
    ExternalLink,
    FileSpreadsheet,
    History,
    LayoutDashboard,
    LogOut,
    Menu,
    PanelLeft,
    QrCode,
    Users,
} from 'lucide-react';
import { BrandLogo } from '@/shared/components/brand-logo';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Badge } from '@/shared/ui/badge';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/shared/ui/breadcrumb';
import { Button } from '@/shared/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/shared/ui/dropdown-menu';
import { Separator } from '@/shared/ui/separator';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/shared/ui/sheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/shared/ui/tooltip';
import { ExcelPreviewDialog } from '@/features/verification/components/excel-preview-dialog';
import { getInitials } from '@/shared/lib/format';
import { cn } from '@/shared/lib/cn';
import type { SharedPageProps } from '@/shared/types/domain';

export type StaffNavKey = 'dashboard' | 'queue' | 'master' | 'users' | 'audit' | 'qr' | 'students';

interface StaffLayoutProps {
    activeNav: StaffNavKey;
    pageTitle?: string;
    exportQuery?: string;
    children: React.ReactNode;
}

const NAV_TITLES: Record<StaffNavKey, string> = {
    students: 'Data Mahasiswa',
    dashboard: 'Ringkasan Keuangan',
    queue: 'Antrean Verifikasi',
    master: 'Manajemen Data',
    users: 'Akun Petugas',
    audit: 'Riwayat Aktivitas',
    qr: 'Poster QR Code',
};

export function StaffLayout({
    activeNav,
    pageTitle,
    exportQuery = '',
    children,
}: StaffLayoutProps) {
    const { auth, activePeriod, queueBadgeCount } = usePage<SharedPageProps>().props;
    const user = auth.user;
    const isAdmin = user?.role === 'admin';

    const [collapsed, setCollapsed] = React.useState<boolean>(false);
    const [mobileOpen, setMobileOpen] = React.useState<boolean>(false);
    const [excelOpen, setExcelOpen] = React.useState<boolean>(false);

    const operationalLinks: Array<{
        key: StaffNavKey;
        label: string;
        href: string;
        icon: typeof LayoutDashboard;
        badge?: number;
    }> = [
        {
            key: 'dashboard',
            label: 'Ringkasan',
            href: '/dashboard',
            icon: LayoutDashboard,
        },
        {
            key: 'queue',
            label: 'Antrean Verifikasi',
            href: '/verifikasi',
            icon: ClipboardCheck,
            badge: queueBadgeCount,
        },
    ];

    const adminLinks: Array<{
        key: StaffNavKey;
        label: string;
        href: string;
        icon: typeof Database;
    }> = [
        { key: 'students', label: 'Data Mahasiswa', href: '/admin/students', icon: Users },
        { key: 'master', label: 'Manajemen Data', href: '/admin/master-data', icon: Database },
        { key: 'users', label: 'Akun Petugas', href: '/admin/users', icon: Users },
        { key: 'audit', label: 'Riwayat Aktivitas', href: '/admin/audit-logs', icon: History },
        { key: 'qr', label: 'Poster QR Code', href: '/admin/qr-poster', icon: QrCode },
    ];

    const handleLogout = () => {
        router.post('/logout');
    };

    const renderNavLink = (
        item: {
            key: StaffNavKey;
            label: string;
            href: string;
            icon: typeof LayoutDashboard;
            badge?: number;
        },
        isMobileDrawer = false
    ) => {
        const Icon = item.icon;
        const isActive = activeNav === item.key;
        const showLabel = !collapsed || isMobileDrawer;

        const buttonEl = (
            <Link
                aria-current={isActive ? 'page' : undefined}
                href={item.href}
                onClick={() => isMobileDrawer && setMobileOpen(false)}
                className={cn(
                    'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-semibold'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                    !showLabel && 'justify-center px-2'
                )}
            >
                <Icon className={cn('size-4 shrink-0', isActive && 'text-yellow-deep')} />
                {showLabel && <span className="truncate flex-1">{item.label}</span>}
                {showLabel && typeof item.badge === 'number' && item.badge > 0 && (
                    <Badge variant="default" className="border-transparent bg-neutral-900 px-1.5 py-0 text-[11px] text-white dark:bg-neutral-200 dark:text-neutral-950">
                        {item.badge}
                    </Badge>
                )}
            </Link>
        );

        if (!showLabel) {
            return (
                <Tooltip key={item.key}>
                    <TooltipTrigger asChild>{buttonEl}</TooltipTrigger>
                    <TooltipContent side="right">
                        {item.label}
                        {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
                    </TooltipContent>
                </Tooltip>
            );
        }

        return <React.Fragment key={item.key}>{buttonEl}</React.Fragment>;
    };

    return (
        <div className="flex min-h-screen w-full bg-background">
            {/* Desktop Sidebar (shadcn sidebar-07 template) */}
            <aside
                className={cn(
                    'no-print sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-200 lg:flex',
                    collapsed ? 'w-16' : 'w-60'
                )}
            >
                <div
                    className={cn(
                        'flex h-14 items-center border-b border-sidebar-border px-4',
                        collapsed && 'justify-center px-2'
                    )}
                >
                    <Link href="/dashboard">
                        <BrandLogo compact={collapsed} subtitle="Administrasi Keuangan" />
                    </Link>
                </div>

                <div className="flex-1 space-y-5 overflow-y-auto p-3">
                    <div className="space-y-1">
                        {!collapsed && (
                            <div className="px-3 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                                Operasional
                            </div>
                        )}
                        {operationalLinks.map((item) => renderNavLink(item))}
                    </div>

                    {isAdmin && (
                        <div className="space-y-1">
                            {!collapsed && (
                                <div className="px-3 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                                    Manajemen
                                </div>
                            )}
                            {collapsed && <Separator className="my-2" />}
                            {adminLinks.map((item) => renderNavLink(item))}
                        </div>
                    )}
                </div>

                {/* User Profile Dropdown Footer */}
                <div className="border-t border-sidebar-border p-3">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost"
                                type="button"
                                className={cn(
                                    'h-auto flex w-full items-center gap-2.5 rounded-lg p-2 text-left text-sm transition-colors hover:bg-sidebar-accent cursor-pointer',
                                    collapsed && 'justify-center p-1.5'
                                )}
                            >
                                <Avatar className="size-8 rounded-md">
                                    <AvatarFallback className="rounded-md bg-yellow-muted text-yellow-ink font-semibold">
                                        {getInitials(user?.name)}
                                    </AvatarFallback>
                                </Avatar>
                                {!collapsed && (
                                    <>
                                        <div className="grid flex-1 leading-tight">
                                            <span className="truncate text-xs font-semibold">
                                                {user?.name}
                                            </span>
                                            <span className="truncate text-[11px] text-muted-foreground">
                                                {isAdmin ? 'Administrator' : 'Staf Verifikator'}
                                            </span>
                                        </div>
                                        <ChevronsUpDown className="size-4 text-muted-foreground" />
                                    </>
                                )}
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent side="top" align="start" className="w-56">
                            <DropdownMenuLabel className="font-normal">
                                <div className="flex flex-col space-y-1">
                                    <p className="text-sm font-medium leading-none">{user?.name}</p>
                                    <p className="text-xs text-muted-foreground">{user?.email}</p>
                                </div>
                            </DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem asChild>
                                <Link href="/">
                                    <ExternalLink className="size-4" />
                                    <span>Buka Portal Mahasiswa</span>
                                </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setExcelOpen(true)}>
                                <FileSpreadsheet className="size-4" />
                                <span>Unduh Rekonsiliasi (.xlsx)</span>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                                <LogOut className="size-4" />
                                <span>Keluar Sesi</span>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </aside>

            {/* Mobile Navigation Sheet */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetContent side="left" className="w-72 p-0">
                    <SheetHeader className="border-b p-4 text-left">
                        <SheetTitle>
                            <BrandLogo subtitle="Administrasi Keuangan" />
                        </SheetTitle>
                        <SheetDescription className="sr-only">
                            Navigasi panel staf verifikator dan super admin SIPABU UNSAP
                        </SheetDescription>
                    </SheetHeader>
                    <div className="flex-1 space-y-5 overflow-y-auto p-3">
                        <div className="space-y-1">
                            <div className="px-3 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                                Operasional
                            </div>
                            {operationalLinks.map((item) => renderNavLink(item, true))}
                        </div>
                        {isAdmin && (
                            <div className="space-y-1">
                                <div className="px-3 pb-1 font-mono text-[10px] font-medium tracking-[0.14em] text-muted-foreground uppercase">
                                    Manajemen
                                </div>
                                {adminLinks.map((item) => renderNavLink(item, true))}
                            </div>
                        )}
                    </div>
                    <div className="border-t p-3">
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full justify-start text-destructive hover:text-destructive"
                            onClick={handleLogout}
                        >
                            <LogOut className="size-4" />
                            <span>Keluar ({user?.name})</span>
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>

            {/* Main Inset Workspace */}
            <div className="flex min-w-0 flex-1 flex-col">
                <header className="no-print sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6">
                    <div className="flex items-center gap-2.5">
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="lg:hidden"
                            onClick={() => setMobileOpen(true)}
                            aria-label="Buka sidebar"
                        >
                            <Menu className="size-4" />
                        </Button>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            className="hidden lg:inline-flex"
                            onClick={() => setCollapsed((prev) => !prev)}
                            aria-label="Ciutkan sidebar"
                        >
                            <PanelLeft className="size-4" />
                        </Button>
                        <Separator orientation="vertical" className="h-4 bg-foreground/20" />
                        <Breadcrumb>
                            <BreadcrumbList>
                                <BreadcrumbItem className="hidden xl:inline-flex">
                                    <BreadcrumbLink asChild>
                                        <Link href="/dashboard">Administrasi Keuangan</Link>
                                    </BreadcrumbLink>
                                </BreadcrumbItem>
                                <BreadcrumbSeparator className="hidden xl:inline-flex" />
                                <BreadcrumbItem>
                                    <BreadcrumbPage>
                                        {pageTitle ?? NAV_TITLES[activeNav]}
                                    </BreadcrumbPage>
                                </BreadcrumbItem>
                            </BreadcrumbList>
                        </Breadcrumb>
                    </div>

                    <div className="flex items-center gap-2">
                        {activePeriod && (
                            <Badge variant="secondary" className="hidden md:inline-flex font-normal">
                                Periode {activePeriod.name}
                            </Badge>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setExcelOpen(true)}
                        >
                            <FileSpreadsheet className="size-4 text-yellow-deep" />
                            <span className="hidden sm:inline">Unduh Excel (.xlsx)</span>
                            <span className="sm:hidden">Excel</span>
                        </Button>

                        <Separator orientation="vertical" className="h-4 bg-foreground/20" />
                        <ThemeToggle />
                    </div>
                </header>

                <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-6">
                    <div className="mx-auto w-full max-w-[1600px] space-y-6">{children}</div>
                </main>
                <footer className="no-print border-t px-4 py-4 text-xs text-muted-foreground sm:px-6">SIPABU · Administrasi Keuangan Universitas Sebelas April</footer>
            </div>

            <ExcelPreviewDialog
                open={excelOpen}
                onOpenChange={setExcelOpen}
                queryString={exportQuery}
            />
        </div>
    );
}
