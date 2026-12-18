import { Button } from '@/shared/ui/button';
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
import type { PaymentChannel } from '@/shared/types/domain';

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
        title: 'Mobile / Internet Banking',
        description: 'Transfer dari bank mana pun ke rekening UNSAP di BJB atau BNI.',
        icon: Smartphone,
    },
    {
        id: 'ch_teller',
        title: 'Teller BJB / BNI',
        description: 'Laporkan setoran melalui teller BJB atau BNI ke rekening penerima UNSAP.',
        badge: 'Slip Kertas',
        icon: Building2,
    },
    {
        id: 'ch_atm',
        title: 'Transfer melalui ATM',
        description: 'ATM bank mana pun, dengan tujuan rekening UNSAP di BJB atau BNI.',
        icon: CreditCard,
    },
    {
        id: 'ch_transfer',
        title: 'Transfer Bank',
        description: 'Transfer sesama bank atau antarbank ke BJB atau BNI. Pilih bank tujuan sesuai bukti.',
        icon: ArrowRightLeft,
    },
];

const PACKAGE_ITEMS: PresetCardItem[] = [
    {
        id: 'pkg_upp',
        title: 'UPP Semester',
        description: 'Mulai laporan UPP sesuai periode ganjil atau genap yang aktif. Periksa kembali pilihan jenis pembayaran.',
        badge: 'Semua Fakultas',
        icon: BookOpen,
    },
    {
        id: 'pkg_multi',
        title: 'Paket UPP + Praktikum',
        description: 'Contoh rincian UPP dan praktikum dalam satu laporan. Periksa kembali jenis biaya yang dipilih.',
        badge: 'Gabungan',
        icon: Layers,
    },
    {
        id: 'pkg_pmb',
        title: 'Paket PMB + PKKMB + Jaket',
        description: 'Contoh rincian PMB, PKKMB, dan jaket dalam satu laporan. Sesuaikan dengan bukti pembayaran.',
        badge: 'Maba / PMB',
        icon: GraduationCap,
    },
    {
        id: 'pkg_fti',
        title: 'SKS Khusus Mahasiswa FTI',
        description: 'Contoh laporan biaya SKS untuk mahasiswa Fakultas Teknologi Informasi.',
        badge: 'Khusus FTI',
        icon: Code2,
    },
    {
        id: 'pkg_fikes',
        title: 'Profesi Ners & Angkat Sumpah',
        description: 'Contoh pilihan biaya Profesi Ners dan angkat sumpah untuk mahasiswa FIKES.',
        badge: 'Khusus FIKES',
        icon: HeartPulse,
    },
    {
        id: 'pkg_fkip',
        title: 'PPLK / PPA & PPLTM',
        description: 'Contoh laporan biaya praktik lapangan untuk mahasiswa FKIP.',
        badge: 'FKIP',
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
        title: 'Perbaiki Laporan',
        description: 'Jika petugas meminta perbaikan, ubah data atau bukti pembayaran melalui halaman Cek Status.',
        badge: 'Maksimal 3 Kali',
        icon: RefreshCw,
        actionType: 'track',
    },
    {
        id: 'srv_cert',
        title: 'Bukti Verifikasi Digital',
        description: 'Cetak atau simpan bukti verifikasi setelah laporan disetujui petugas.',
        badge: 'Setelah Disetujui',
        icon: Award,
        actionType: 'track',
    },
    {
        id: 'srv_guide',
        title: 'Panduan Visual Bukti Pembayaran',
        description: 'Periksa bagian bukti teller atau transfer yang harus terbaca sebelum mengunggah.',
        icon: BookOpenCheck,
        actionType: 'guide',
    },
];

interface ChannelPresetGridProps {
    channels: PaymentChannel[];
    isOpenForSubmission?: boolean;
    onOpenGuide: () => void;
}

export function ChannelPresetGrid({
    channels,
    isOpenForSubmission = true,
    onOpenGuide,
}: ChannelPresetGridProps) {
    const availableMethods = new Set(channels.map((channel) => channel.channel_type));
    const methodItems = CHANNEL_ITEMS.filter((item) => availableMethods.has(item.id.slice(3))).map((item) => {
        const method = item.id.slice(3);
        const bankLabel = [...new Set(channels.filter((channel) => channel.channel_type === method)
            .map((channel) => channel.bank_name?.replace(/^Bank\s+/i, '')).filter(Boolean))].join(' / ');
        return {
            ...item,
            title: item.id === 'ch_teller' ? `Teller ${bankLabel}` : item.title,
            description: item.description.replaceAll('BJB atau BNI', bankLabel).replaceAll('BJB / BNI', bankLabel),
        };
    });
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
                    'grid grid-cols-1 gap-0 overflow-hidden rounded-md py-0',
                    total >= 2 && 'sm:grid-cols-2',
                    columns === 3 && total >= 3 && 'lg:grid-cols-3'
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
                        columns === 3 && total >= 3 && (idx < lgLastRowStart ? 'lg:border-b' : 'lg:border-b-0'),
                        columns === 3 && total >= 3 && (idx % 3 !== 2 ? 'lg:border-r' : 'lg:border-r-0')
                    );

                    return (
                        <Button variant="ghost"
                            key={item.id}
                            type="button"
                            disabled={disabled}
                            onClick={() => handleCardAction(item)}
                            className={cn(
                                'h-auto whitespace-normal rounded-none group flex flex-col justify-between gap-6 bg-transparent p-6 text-left transition-colors focus-visible:bg-yellow-muted/35 focus-visible:outline-none',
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
                                          : 'Buat Laporan'}
                                </span>
                                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
                            </div>
                        </Button>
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
                        LAYANAN PEMBAYARAN
                    </div>
                    <h2 className="text-xl font-semibold tracking-tight text-foreground">
                        Laporan dan Layanan
                    </h2>
                    <p className="text-xs text-muted-foreground">
                        Pilih metode atau contoh rincian untuk memulai laporan, atau buka layanan pelacakan dan panduan.
                    </p>
                </div>
                <TabsList className="w-full sm:w-auto">
                    <TabsTrigger value="kanal">Metode</TabsTrigger>
                    <TabsTrigger value="paket">Contoh Rincian</TabsTrigger>
                    <TabsTrigger value="layanan">Layanan</TabsTrigger>
                </TabsList>
            </div>

            <TabsContent value="kanal" className="mt-0">
                {methodItems.length > 0 ? renderGrid(methodItems, 3) : <p className="rounded-md border p-6 text-sm text-muted-foreground">Belum ada metode pembayaran yang siap digunakan. Hubungi Bagian Keuangan untuk informasi rekening resmi.</p>}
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
