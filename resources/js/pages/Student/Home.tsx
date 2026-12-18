import { Head, Link } from '@inertiajs/react';
import {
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

export default function Home({ channels, stats, activePeriod }: HomePageProps) {
    const isOpen = Boolean(activePeriod?.is_open_for_submission);
    const availableBanks = [...new Set(channels.map((channel) => channel.bank_name?.replace(/^Bank\s+/i, '')).filter(Boolean))];
    const destinationLabel = availableBanks.length > 0 ? availableBanks.join(' / ') : 'Belum tersedia';

    return (
        <>
            <Head title="Portal Pelaporan Bukti Pembayaran" />
            <PublicLayout activeNav="home">
                {({ openGuide }) => (
                    <div className="space-y-12">
                        {!isOpen && (
                            <Alert variant="destructive">
                                <Lock className="size-4" />
                                <AlertTitle>Pelaporan Belum Dibuka</AlertTitle>
                                <AlertDescription>
                                    {activePeriod
                                        ? <>Penerimaan laporan untuk periode <strong>{activePeriod.name}</strong> sedang ditutup.</>
                                        : 'Belum ada periode pelaporan yang aktif.'}{' '}
                                    Anda tetap dapat memeriksa status laporan sebelumnya.
                                </AlertDescription>
                            </Alert>
                        )}

                        {/* [ 01 ] Editorial Split Hero with Unclipped Blended UNSAP Yellow Atmosphere */}
                        <section className="grid grid-cols-1 items-center gap-8 border-b border-border pb-10 pt-2 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
                            <div className="space-y-6">
                                <h1 className="max-w-xl text-3xl font-semibold tracking-tight text-foreground leading-[1.08] sm:text-4xl lg:text-[2.65rem]">
                                    Pelaporan Pembayaran Mahasiswa dan Calon Mahasiswa
                                </h1>

                                <p className="max-w-xl text-sm text-muted-foreground leading-relaxed sm:text-[15px]">
                                    Laporkan pembayaran ke rekening UNSAP yang tersedia dengan mengunggah buktinya. Simpan Kode Lapor yang diberikan setelah pengiriman untuk memeriksa hasilnya.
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

                                    <Button variant="ghost"
                                        type="button"
                                        onClick={openGuide}
                                        className="portal-nav-effect self-center text-xs sm:self-auto sm:text-sm"
                                    >
                                        <BookOpenCheck className="size-4 shrink-0" />
                                        <span>Panduan Pembayaran</span>
                                    </Button>
                                </div>
                            </div>

                            <section aria-label="Informasi layanan pembayaran" className="relative isolate min-w-0 overflow-hidden px-5 py-7 sm:px-8 sm:py-9">
                                <div aria-hidden="true" className="ambient-yellow-blend pointer-events-none absolute inset-0 -z-10" />
                                <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    <span aria-hidden="true">+</span><span>UNSAP / SUMEDANG</span><span aria-hidden="true">+</span>
                                </div>
                                <dl className="my-6 space-y-4 border-y border-foreground/10 py-5">
                                    <div className="grid grid-cols-[1fr_auto] items-baseline gap-4"><dt className="text-xs text-muted-foreground">Tujuan pembayaran</dt><dd className="text-right text-sm font-medium">{destinationLabel}</dd></div>
                                    <div className="grid grid-cols-[1fr_auto] items-baseline gap-4"><dt className="text-xs text-muted-foreground">Status laporan</dt><dd className="text-right text-sm font-medium">Dapat dipantau</dd></div>
                                    <div className="grid grid-cols-[1fr_auto] items-baseline gap-4"><dt className="text-xs text-muted-foreground">Setelah disetujui</dt><dd className="text-right text-sm font-medium">Unduh bukti verifikasi</dd></div>
                                </dl>
                                <p className="text-xs leading-relaxed text-muted-foreground">Simpan Kode Lapor untuk memeriksa status. Bukti verifikasi tersedia setelah laporan disetujui petugas.</p>
                            </section>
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
                                    {stats.verifiedTotal} Laporan
                                </div>
                            </div>
                            <div className="space-y-1.5 border-b border-l border-border py-5 pl-4 lg:border-b-0 lg:px-5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    02 / ANTREAN AKTIF
                                </div>
                                <div className="font-mono text-lg font-semibold tracking-tight tabular-nums text-foreground">
                                    {stats.activeQueue} Laporan
                                </div>
                            </div>
                            <div className="space-y-1.5 border-border py-5 pr-4 lg:border-l lg:px-5">
                                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                    03 / CAKUPAN AKADEMIK
                                </div>
                                <div className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
                                    {stats.facultiesCount} Fakultas / {stats.prodisCount} Program Studi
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
                            channels={channels}
                            isOpenForSubmission={isOpen}
                            onOpenGuide={openGuide}
                        />
                    </div>
                )}
            </PublicLayout>
        </>
    );
}
