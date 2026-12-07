import { Head, Link } from '@inertiajs/react';
import {
    ArrowUpRight,
    BookOpenCheck,
    FilePlus2,
    Lock,
    SearchCheck,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/public-layout';
import { ChannelPresetGrid } from '@/features/student-portal/components/channel-preset-grid';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import type { AcademicPeriod, PaymentChannel } from '@/shared/types/domain';

interface HomePageProps {
    channels: PaymentChannel[];
    stats: {
        activeQueue: number;
        verifiedTotal: number;
        facultiesCount: number;
        prodisCount: number;
        paymentTypesCount: number;
    };
    activePeriod: AcademicPeriod | null;
}

export default function Home({ stats, activePeriod }: HomePageProps) {
    const isOpen = Boolean(activePeriod?.is_open_for_submission);

    return (
        <>
            <Head title="Portal Pelaporan Bukti Pembayaran" />
            <PublicLayout activeNav="home">
                {({ openGuide }) => (
                    <div className="space-y-12">
                        {!isOpen && activePeriod && (
                            <Alert variant="destructive">
                                <Lock className="size-4" />
                                <AlertTitle>Pelaporan Ditutup Sementara</AlertTitle>
                                <AlertDescription>
                                    Formulir pelaporan untuk periode{' '}
                                    <strong>{activePeriod.name}</strong> sedang ditutup sementara
                                    oleh Bagian Keuangan UNSAP. Anda tetap dapat melacak status
                                    laporan sebelumnya atau mengunduh bukti verifikasi.
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* [ 01 ] Editorial Split Hero with Unclipped Blended UNSAP Yellow Atmosphere */}
                        <section className="grid grid-cols-1 items-center gap-8 border-b border-border pb-10 pt-2 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                            <div className="space-y-6">
                                <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                                    <span>[ 01 ] PELAPORAN BUKTI PEMBAYARAN</span>
                                    <span className="text-border">/</span>
                                    <span>BANK BJB</span>
                                    {activePeriod && (
                                        <>
                                            <span className="text-border">/</span>
                                            <span className="text-yellow-deep">
                                                {activePeriod.name}
                                            </span>
                                        </>
                                    )}
                                </div>

                                <h1 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground leading-[1.08] sm:text-4xl lg:text-[2.65rem]">
                                    Pelaporan Bukti Pembayaran Kuliah UNSAP.
                                </h1>

                                <p className="max-w-xl text-sm text-muted-foreground leading-relaxed sm:text-[15px]">
                                    Unggah bukti setoran Bank BJB dari Teller, BJB DIGI, ATM, atau
                                    Transfer Antarbank tanpa antre di loket. Dapatkan Kode Lapor
                                    langsung dan unduh Bukti Verifikasi Digital ber-QR resmi Bagian
                                    Keuangan.
                                </p>

                                <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
                                    <div className="grid w-full grid-cols-2 gap-2.5 sm:flex sm:w-auto sm:items-center sm:gap-2.5">
                                        <Button
                                            size="lg"
                                            className="w-full px-3 text-xs sm:w-auto sm:px-5 sm:text-sm"
                                            disabled={!isOpen}
                                            asChild={isOpen}
                                        >
                                            {isOpen ? (
                                                <Link href="/lapor">
                                                    <FilePlus2 className="size-4" />
                                                    <span>Lapor Pembayaran</span>
                                                </Link>
                                            ) : (
                                                <span>
                                                    <Lock className="size-4" /> Pelaporan Ditutup
                                                </span>
                                            )}
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="lg"
                                            className="w-full px-3 text-xs sm:w-auto sm:px-5 sm:text-sm"
                                            asChild
                                        >
                                            <Link href="/cek-status">
                                                <SearchCheck className="size-4" />
                                                <span>Cek Status &amp; Bukti</span>
                                            </Link>
                                        </Button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={openGuide}
                                        className="group inline-flex cursor-pointer items-center justify-center gap-2 self-center py-1.5 text-xs font-medium text-muted-foreground underline-offset-4 decoration-foreground/35 transition-colors hover:text-foreground hover:underline focus-visible:text-foreground focus-visible:outline-none sm:ml-2 sm:self-auto sm:text-sm"
                                    >
                                        <BookOpenCheck className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-yellow-deep" />
                                        <span>Panduan Slip</span>
                                    </button>
                                </div>
                            </div>

                            {/* Unclipped Diffused Yellow Light Field — blends naturally on all four sides */}
                            <div className="relative isolate flex min-h-[250px] flex-col justify-between px-6 py-7 sm:min-h-[290px] sm:px-8">
                                <div
                                    aria-hidden="true"
                                    className="ambient-yellow-orb pointer-events-none absolute -inset-12 -z-10 sm:-inset-16 lg:-inset-20"
                                />

                                <div className="flex items-center justify-between font-mono text-[11px] text-foreground/35 select-none">
                                    <span>+</span>
                                    <span className="tracking-[0.14em] uppercase">
                                        UNSAP / SUMEDANG
                                    </span>
                                    <span>+</span>
                                </div>

                                <div className="my-6 space-y-3 border-y border-foreground/10 py-5">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-mono uppercase tracking-wider text-muted-foreground">
                                            Kanal Mitra Resmi
                                        </span>
                                        <span className="font-mono font-medium text-foreground">
                                            BANK BJB
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-mono uppercase tracking-wider text-muted-foreground">
                                            Integritas Berkas
                                        </span>
                                        <span className="font-mono font-medium text-foreground">
                                            SHA-256 + PRIVATE STORAGE
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-mono uppercase tracking-wider text-muted-foreground">
                                            Dokumen Keluaran
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono font-medium text-yellow-ink">
                                            <span>SERTIFIKAT QR SAH</span>
                                            <ArrowUpRight className="size-3.5" />
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.12em] text-muted-foreground uppercase">
                                    <span>FIG 01. ALUR VALIDASI SLIP DIGITAL</span>
                                    <span className="text-foreground/35 select-none">+</span>
                                </div>
                            </div>
                        </section>

                        {/* Forma 4-Column Hairline Metrics Strip */}
                        <section
                            aria-label="Ringkasan Statistik Portal"
                            className="-mt-12 grid grid-cols-2 border-b border-border lg:grid-cols-4"
                        >
                            <div className="space-y-1.5 border-b border-border py-5 pr-4 lg:border-b-0 lg:px-5 lg:first:pl-0">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    01 / TERVERIFIKASI
                                </div>
                                <div className="font-mono text-lg font-semibold tracking-tight tabular-nums text-foreground">
                                    {stats.verifiedTotal} Slip
                                </div>
                            </div>
                            <div className="space-y-1.5 border-b border-l border-border py-5 pl-4 lg:border-b-0 lg:px-5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    02 / ANTREAN AKTIF
                                </div>
                                <div className="font-mono text-lg font-semibold tracking-tight tabular-nums text-foreground">
                                    {stats.activeQueue} Tiket
                                </div>
                            </div>
                            <div className="space-y-1.5 border-border py-5 pr-4 lg:border-l lg:px-5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    03 / CAKUPAN AKADEMIK
                                </div>
                                <div className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                                    {stats.facultiesCount} Fakultas • {stats.prodisCount} Prodi
                                </div>
                            </div>
                            <div className="space-y-1.5 border-l border-border py-5 pl-4 lg:px-5 lg:last:pr-0">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    04 / POS PEMBAYARAN
                                </div>
                                <div className="font-mono text-lg font-semibold tracking-tight tabular-nums text-foreground">
                                    {stats.paymentTypesCount} Jenis Biaya
                                </div>
                            </div>
                        </section>

                        {/* INDEX_02 Preset & Service Catalog */}
                        <ChannelPresetGrid
                            isOpenForSubmission={isOpen}
                            onOpenGuide={openGuide}
                        />
                    </div>
                )}
            </PublicLayout>
        </>
    );
}
