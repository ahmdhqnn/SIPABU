import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Home, RefreshCw } from 'lucide-react';
import { BrandLogo } from '@/shared/components/brand-logo';
import { ThemeToggle } from '@/shared/components/theme-toggle';
import { Button } from '@/shared/ui/button';
import { Separator } from '@/shared/ui/separator';

interface ErrorPageProps {
    status: number;
    message?: string | null;
}

interface ErrorCopy {
    eyebrow: string;
    title: string;
    description: string;
    preferReload?: boolean;
}

const ERROR_CATALOG: Record<number, ErrorCopy> = {
    401: {
        eyebrow: 'AUTENTIKASI DIPERLUKAN',
        title: 'Silakan Masuk',
        description:
            'Anda perlu masuk menggunakan akun petugas Bagian Keuangan yang aktif untuk membuka halaman ini.',
    },
    403: {
        eyebrow: 'AKSES DIBATASI',
        title: 'Akses ke Halaman Ini Dibatasi',
        description:
            'Akun Anda tidak memiliki izin untuk membuka halaman ini. Hubungi administrator aplikasi jika membutuhkan akses.',
    },
    404: {
        eyebrow: 'TIDAK DITEMUKAN',
        title: 'Halaman Tidak Ditemukan',
        description:
            'Tautan yang Anda tuju tidak tersedia, sudah dipindahkan, atau alamat URL keliru diketik.',
    },
    419: {
        eyebrow: 'SESI KEDALUWARSA',
        title: 'Sesi Halaman Telah Berakhir',
        description:
            'Sesi halaman telah berakhir. Muat ulang halaman, periksa kembali isian, lalu kirim ulang formulir.',
        preferReload: true,
    },
    429: {
        eyebrow: 'BATAS PERMINTAAN',
        title: 'Terlalu Banyak Permintaan',
        description:
            'Batas permintaan sementara tercapai. Tunggu beberapa saat sebelum mencoba kembali.',
        preferReload: true,
    },
    500: {
        eyebrow: 'GANGGUAN SERVER',
        title: 'Terjadi Gangguan Layanan Internal',
        description:
            'Sistem mengalami kendala saat memproses permintaan Anda. Silakan muat ulang halaman atau coba beberapa saat lagi.',
        preferReload: true,
    },
    503: {
        eyebrow: 'PEMELIHARAAN SISTEM',
        title: 'Layanan Sedang Dalam Pemeliharaan',
        description:
            'SIGAP UNSAP sedang dalam pemeliharaan. Silakan coba kembali nanti.',
        preferReload: true,
    },
};

export default function ErrorPage({ status, message }: ErrorPageProps) {
    const page = usePage();
    const isAuthenticated = Boolean(page.props?.auth?.user);

    const copy: ErrorCopy = ERROR_CATALOG[status] ?? {
        eyebrow: 'TERJADI KESALAHAN',
        title: 'Permintaan Tidak Dapat Diproses',
        description: 'Terjadi kendala yang tidak terduga. Silakan kembali ke beranda atau muat ulang halaman.',
        preferReload: true,
    };
    const description = status === 403 && !isAuthenticated
        ? 'Periksa status laporan dengan Kode Lapor dan NIM atau nomor pendaftaran PMB untuk mengetahui apakah bukti verifikasi sudah tersedia.'
        : copy.description;

    const homeHref = isAuthenticated ? '/dashboard' : status === 403 ? '/cek-status' : '/';
    const homeLabel = isAuthenticated ? 'Kembali ke Ringkasan' : status === 403 ? 'Buka Cek Status' : 'Kembali ke Beranda';

    const handleSecondaryAction = () => {
        if (copy.preferReload) {
            window.location.reload();
            return;
        }
        if (window.history.length > 1) {
            window.history.back();
            return;
        }
        window.location.assign(homeHref);
    };

    return (
        <>
            <Head title={`${status} — ${copy.title}`} />
            <div className="flex min-h-screen flex-col overflow-x-clip bg-background">
                <header className="w-full border-b border-border bg-background/90 backdrop-blur-md">
                    <div className="mx-auto flex h-15 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
                        <Link href={homeHref} className="focus:outline-none">
                            <BrandLogo subtitle="Universitas Sebelas April" />
                        </Link>
                        <div className="flex items-center gap-2">
                            <span className="hidden font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:inline">
                                KODE {status}
                            </span>
                            <Separator orientation="vertical" className="hidden h-4 sm:block" />
                            <ThemeToggle />
                        </div>
                    </div>
                </header>

                <main className="relative isolate flex flex-1 items-center justify-center px-4 py-14 sm:px-6">
                    <div
                        aria-hidden="true"
                        className="ambient-yellow-orb pointer-events-none absolute left-1/2 top-1/2 -z-10 size-80 -translate-x-1/2 -translate-y-1/2 sm:size-96"
                    />

                    <div className="mx-auto w-full max-w-lg space-y-6 text-center">
                        <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground">
                            [ {copy.eyebrow} ]
                        </div>

                        <div className="font-mono text-6xl font-semibold tracking-tight tabular-nums text-foreground sm:text-7xl">
                            {status}
                        </div>

                        <div className="space-y-2.5">
                            <h1 className="text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                                {copy.title}
                            </h1>
                            <p className="mx-auto max-w-md text-sm text-muted-foreground leading-relaxed">
                                {description}
                            </p>
                        </div>

                        {message && (
                            <div className="mx-auto max-w-md rounded-md border border-border bg-card/85 px-4 py-3 text-xs text-muted-foreground">
                                {message}
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-center gap-2.5 pt-2 sm:flex-row">
                            <Button asChild size="lg" className="w-full sm:w-auto">
                                <Link href={homeHref}>
                                    <Home className="size-4" />
                                    <span>{homeLabel}</span>
                                </Link>
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                className="w-full sm:w-auto"
                                onClick={handleSecondaryAction}
                            >
                                {copy.preferReload ? (
                                    <>
                                        <RefreshCw className="size-4" />
                                        <span>Muat Ulang Halaman</span>
                                    </>
                                ) : (
                                    <>
                                        <ArrowLeft className="size-4" />
                                        <span>Halaman Sebelumnya</span>
                                    </>
                                )}
                            </Button>
                        </div>
                    </div>
                </main>

                <footer className="border-t border-border bg-background">
                    <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 font-mono text-[11px] text-muted-foreground sm:px-6">
                        <span>SIGAP UNSAP — BAGIAN KEUANGAN</span>
                        <span>HTTP {status}</span>
                    </div>
                </footer>
            </div>
        </>
    );
}
