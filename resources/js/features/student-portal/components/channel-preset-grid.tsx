import { router } from '@inertiajs/react';
import {
    ArrowRight,
    ArrowRightLeft,
    Award,
    BookOpen,
    BookOpenCheck,
    Building2,
    Code2,
    CreditCard,
    GraduationCap,
    HeartPulse,
    Layers,
    RefreshCw,
    SearchCheck,
    Smartphone,
} from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Card } from '@/shared/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { cn } from '@/shared/lib/cn';

interface PresetCardItem {
    id: string;
    title: string;
    description: string;
    badge?: string;
    icon: typeof Smartphone;
    actionType?: 'preset' | 'guide' | 'track';
}

const CHANNEL_ITEMS: PresetCardItem[] = [
    {
        id: 'ch_digi',
        title: 'BJB DIGI / DIGI Mobile',
        description: 'Unggah tangkapan layar bukti transaksi sukses dari aplikasi Mobile Banking BJB.',
        badge: 'Populer',
        icon: Smartphone,
    },
    {
        id: 'ch_teller',
        title: 'Teller Bank BJB',
        description: 'Unggah foto slip kertas setoran tunai resmi dengan validasi dan cap teller BJB.',
        badge: 'Slip Kertas',
        icon: Building2,
    },
    {
        id: 'ch_atm',
        title: 'ATM Bank BJB',
        description: 'Unggah foto struk mesin ATM Bank BJB dengan nomor referensi tercetak jelas.',
        icon: CreditCard,
    },
    {
        id: 'ch_transfer',
        title: 'Transfer Antarbank ke BJB',
        description: 'Pembayaran via BI-Fast, Virtual Account, atau transfer online ke rekening BJB UNSAP.',
        icon: ArrowRightLeft,
    },
    {
        id: 'ch_multi',
        title: 'Slip Gabungan Multi-Item',
        description: 'Satu struk Bank BJB untuk membayar dua atau lebih pos biaya sekaligus tanpa duplikasi.',
        badge: 'Multi-Item',
        icon: Layers,
    },
    {
        id: 'ch_pmb',
        title: 'Calon Mahasiswa Baru (PMB)',
        description: 'Pelaporan khusus pendaftar baru menggunakan Nomor Pendaftaran PMB tanpa NIM.',
        badge: 'Tanpa NIM',
        icon: GraduationCap,
    },
];

const PACKAGE_ITEMS: PresetCardItem[] = [
    {
        id: 'pkg_upp',
        title: 'UPP Semester Aktif',
        description: 'Pembayaran Uang Pokok Pendidikan (UPP Ganjil / Genap) untuk seluruh fakultas.',
        badge: 'Semua Fakultas',
        icon: BookOpen,
    },
    {
        id: 'pkg_multi',
        title: 'Paket UPP + Praktikum',
        description: 'Template dua baris item otomatis untuk pembayaran UPP digabung biaya Praktikum.',
        badge: 'Multi-Item',
        icon: Layers,
    },
    {
        id: 'pkg_pmb',
        title: 'Paket PMB + PKKMB + Jaket',
        description: 'Template tiga pos biaya awal bagi Calon Mahasiswa Baru dalam satu slip setoran.',
        badge: 'Maba / PMB',
        icon: GraduationCap,
    },
    {
        id: 'pkg_fti',
        title: 'SKS Khusus Mahasiswa FTI',
        description: 'Pos pembayaran SKS khusus Fakultas Teknologi Informasi (MI, SI, Informatika).',
        badge: 'Khusus FTI',
        icon: Code2,
    },
    {
        id: 'pkg_fikes',
        title: 'Profesi Ners & Angkat Sumpah',
        description: 'Pos biaya terproteksi khusus mahasiswa Fakultas Ilmu Kesehatan (FIKES).',
        badge: 'Khusus FIKES',
        icon: HeartPulse,
    },
    {
        id: 'pkg_fkip',
        title: 'PPLK / PPA & PPLTM',
        description: 'Praktik pengalaman lapangan kependidikan untuk Fakultas Keguruan (FKIP).',
        badge: 'Default FKIP',
        icon: BookOpen,
    },
];

const SERVICE_ITEMS: PresetCardItem[] = [
    {
        id: 'srv_track',
        title: 'Lacak Status Verifikasi',
        description: 'Pantau status laporan dengan kombinasi Kode Lapor dan NIM atau Nomor PMB.',
        icon: SearchCheck,
        actionType: 'track',
    },
    {
        id: 'srv_revise',
        title: 'Revisi Mandiri (Maks. 3x)',
        description: 'Perbaiki nomor referensi atau unggah ulang foto slip jika laporan ditolak petugas.',
        badge: 'Prioritas',
        icon: RefreshCw,
        actionType: 'track',
    },
    {
        id: 'srv_cert',
        title: 'Bukti Verifikasi Digital',
        description: 'Unduh sertifikat lunas resmi ber-QR Code keaslian setelah disetujui Bagian Keuangan.',
        badge: 'Resmi QR',
        icon: Award,
        actionType: 'track',
    },
    {
        id: 'srv_guide',
        title: 'Panduan Visual Slip BJB',
        description: 'Lihat contoh foto slip Teller dan tangkapan layar BJB DIGI agar cepat disetujui.',
        icon: BookOpenCheck,
        actionType: 'guide',
    },
];

interface ChannelPresetGridProps {
    isOpenForSubmission?: boolean;
    onOpenGuide: () => void;
}

export function ChannelPresetGrid({
    isOpenForSubmission = true,
    onOpenGuide,
}: ChannelPresetGridProps) {
    const handleCardAction = (item: PresetCardItem) => {
        if (item.actionType === 'guide') {
            onOpenGuide();
            return;
        }
        if (item.actionType === 'track') {
            router.visit('/cek-status');
            return;
        }
        router.visit(`/lapor?preset=${encodeURIComponent(item.id)}`);
    };

    const renderGrid = (items: PresetCardItem[], columns: 2 | 3 = 3) => {
        const total = items.length;
        const smLastRowStart = total - (total % 2 || 2);
        const lgLastRowStart = total - (total % 3 || 3);

        return (
            <Card
                className={cn(
                    'grid grid-cols-1 gap-0 overflow-hidden rounded-md py-0 sm:grid-cols-2',
                    columns === 3 && 'lg:grid-cols-3'
                )}
            >
                {items.map((item, idx) => {
                    const Icon = item.icon;
                    const disabled =
                        !isOpenForSubmission && (!item.actionType || item.actionType === 'preset');
                    const indexCode = String(idx + 1).padStart(2, '0');

                    const cellBorders = cn(
                        'border-border',
                        idx < total - 1 && 'border-b',
                        idx >= smLastRowStart && 'sm:border-b-0',
                        idx % 2 === 0 && 'sm:border-r',
                        columns === 3 && (idx < lgLastRowStart ? 'lg:border-b' : 'lg:border-b-0'),
                        columns === 3 && (idx % 3 !== 2 ? 'lg:border-r' : 'lg:border-r-0')
                    );

                    return (
                        <button
                            key={item.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => handleCardAction(item)}
                            className={cn(
                                'group flex flex-col justify-between gap-6 bg-transparent p-6 text-left transition-colors focus-visible:bg-yellow-muted/35 focus-visible:outline-none',
                                cellBorders,
                                disabled
                                    ? 'cursor-not-allowed opacity-50'
                                    : 'cursor-pointer hover:bg-yellow-muted/30'
                            )}
                        >
                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2.5">
                                        <span className="font-mono text-[11px] text-muted-foreground">
                                            {indexCode}
                                        </span>
                                        <Icon className="size-4 text-muted-foreground transition-colors group-hover:text-yellow-deep" />
                                    </div>
                                    {item.badge && (
                                        <Badge
                                            variant="outline"
                                            className="border-yellow-deep/25 bg-yellow-muted/50 font-mono text-[10px] text-yellow-ink"
                                        >
                                            {item.badge}
                                        </Badge>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <h3 className="text-[15px] font-semibold tracking-tight text-foreground">
                                        {item.title}
                                    </h3>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        {item.description}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-border pt-3 text-xs font-medium text-muted-foreground transition-colors group-hover:text-foreground">
                                <span>
                                    {item.actionType === 'guide'
                                        ? 'Lihat Panduan'
                                        : item.actionType === 'track'
                                          ? 'Buka Layanan'
                                          : 'Pilih & Lapor Slip'}
                                </span>
                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                            </div>
                        </button>
                    );
                })}
            </Card>
        );
    };

    return (
        <Tabs defaultValue="kanal" className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                    <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                        INDEX_02 / KATALOG KANAL &amp; PAKET BIAYA
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">
                        Pilih Kanal atau Paket Pembayaran
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Pilih salah satu template di bawah untuk membuka formulir yang sudah terisi
                        otomatis.
                    </p>
                </div>
                <TabsList className="w-full sm:w-auto">
                    <TabsTrigger value="kanal">Kanal BJB</TabsTrigger>
                    <TabsTrigger value="paket">Paket Biaya</TabsTrigger>
                    <TabsTrigger value="layanan">Layanan</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="kanal" className="mt-0">
                {renderGrid(CHANNEL_ITEMS, 3)}
            </TabsContent>
            <TabsContent value="paket" className="mt-0">
                {renderGrid(PACKAGE_ITEMS, 3)}
            </TabsContent>
            <TabsContent value="layanan" className="mt-0">
                {renderGrid(SERVICE_ITEMS, 2)}
            </TabsContent>
        </Tabs>
    );
}
