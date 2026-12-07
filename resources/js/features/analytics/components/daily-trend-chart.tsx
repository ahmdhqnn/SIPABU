export interface DailyTrendPoint {
    date: string;
    label: string;
    masuk: number;
    verified: number;
}

interface DailyTrendChartProps {
    data: DailyTrendPoint[];
}

export function DailyTrendChart({ data }: DailyTrendChartProps) {
    const maxVal = Math.max(4, ...data.map((d) => Math.max(d.masuk, d.verified)));

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-0.5">
                    <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                        TREN HARIAN
                    </div>
                    <h3 className="text-base font-semibold tracking-tight text-foreground">
                        Volume 5 Hari Terakhir
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        Perbandingan slip masuk terhadap slip terverifikasi lunas
                    </p>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-[2px] bg-yellow-bright" />
                        Masuk
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <span className="size-2.5 rounded-[2px] bg-foreground" />
                        Terverifikasi
                    </span>
                </div>
            </div>

            <div>
                <div className="grid h-48 grid-cols-5 items-end gap-3 border-b border-border pb-3 pt-4">
                    {data.map((point) => {
                        const masukPct = Math.max(6, Math.round((point.masuk / maxVal) * 100));
                        const verifiedPct = Math.max(
                            6,
                            Math.round((point.verified / maxVal) * 100)
                        );
                        return (
                            <div
                                key={point.date}
                                className="flex h-full flex-col items-center justify-end gap-2"
                            >
                                <div className="flex h-full w-full items-end justify-center gap-1.5">
                                    <div className="flex h-full flex-col items-center justify-end gap-1">
                                        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
                                            {point.masuk}
                                        </span>
                                        <div
                                            className="w-4 rounded-t-[2px] bg-yellow-bright transition-all sm:w-5"
                                            style={{ height: `${masukPct}%` }}
                                        />
                                    </div>
                                    <div className="flex h-full flex-col items-center justify-end gap-1">
                                        <span className="font-mono text-[10px] font-medium text-foreground tabular-nums">
                                            {point.verified}
                                        </span>
                                        <div
                                            className="w-4 rounded-t-[2px] bg-foreground transition-all sm:w-5"
                                            style={{ height: `${verifiedPct}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
                <div className="mt-2 grid grid-cols-5 gap-3 text-center font-mono text-xs text-muted-foreground">
                    {data.map((point) => (
                        <span key={point.date}>{point.label}</span>
                    ))}
                </div>
            </div>
        </div>
    );
}
