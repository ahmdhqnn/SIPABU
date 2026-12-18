import { Progress } from '@/shared/ui/progress';
import { formatCurrency } from '@/shared/lib/format';

export interface FacultyStatItem {
    code: string;
    name: string;
    count: number;
    total: number;
}

export interface PaymentTypeStatItem {
    name: string;
    count: number;
    total: number;
}

export function FacultyBreakdownCard({ items }: { items: FacultyStatItem[] }) {
    const maxTotal = Math.max(1, ...items.map((x) => x.total));

    return (
        <div className="space-y-4">
            <div className="space-y-0.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    SEBARAN FAKULTAS
                </div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Nominal Terverifikasi per Fakultas
                </h3>
                <p className="text-xs text-muted-foreground">
                    Jumlah nominal dari laporan yang disetujui petugas
                </p>
            </div>
            <div className="space-y-3.5 pt-1">
                {items.map((item) => {
                    const pct = Math.round((item.total / maxTotal) * 100);
                    return (
                        <div key={item.code} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <div className="truncate">
                                    <span className="font-semibold text-foreground">
                                        {item.code}
                                    </span>{' '}
                                    <span className="text-muted-foreground">
                                        ({item.count} laporan)
                                    </span>
                                </div>
                                <span className="font-mono font-medium tabular-nums">
                                    {formatCurrency(item.total)}
                                </span>
                            </div>
                            <Progress value={pct} className="h-1.5" />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function TopPaymentTypesCard({ items }: { items: PaymentTypeStatItem[] }) {
    const maxTotal = Math.max(1, ...items.map((x) => x.total));

    return (
        <div className="space-y-4 border-b border-border pb-6">
            <div className="space-y-0.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                    KONTRIBUSI POS BIAYA
                </div>
                <h3 className="text-base font-semibold tracking-tight text-foreground">
                    Jenis Pembayaran Terbesar
                </h3>
                <p className="text-xs text-muted-foreground">
                    Jenis pembayaran dengan nominal terverifikasi tertinggi
                </p>
            </div>
            <div className="grid grid-cols-1 gap-x-8 gap-y-4 pt-1 md:grid-cols-2">
                {items.map((item) => {
                    const pct = Math.round((item.total / maxTotal) * 100);
                    return (
                        <div key={item.name} className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                                <div className="truncate">
                                    <span className="font-medium text-foreground">{item.name}</span>{' '}
                                    <span className="text-muted-foreground">
                                        ({item.count} rincian)
                                    </span>
                                </div>
                                <span className="font-mono font-medium tabular-nums">
                                    {formatCurrency(item.total)}
                                </span>
                            </div>
                            <Progress value={pct} className="h-1.5" />
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
