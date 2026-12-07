import { Button } from '@/shared/ui/button';
import { AlertTriangle, Inbox, Lock } from 'lucide-react';
import { EmptyState } from '@/shared/components/empty-state';
import { StatusBadge } from '@/shared/components/status-badge';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { formatCurrency } from '@/shared/lib/format';
import { cn } from '@/shared/lib/cn';
import type { QueueRowDto } from '@/shared/types/domain';

interface QueueListPanelProps {
    reports: QueueRowDto[];
    selectedId?: number;
    totalAmount: number;
    onSelectReport: (reportId: number) => void;
}

export function QueueListPanel({
    reports,
    selectedId,
    totalAmount,
    onSelectReport,
}: QueueListPanelProps) {
    return (
        <Card className="min-w-0 flex flex-col overflow-hidden py-0 2xl:sticky 2xl:top-20 2xl:max-h-[calc(100vh-112px)]">
            <CardHeader className="border-b bg-muted/25 py-3.5 px-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle className="text-sm font-semibold">
                        Daftar Antrean ({reports.length})
                    </CardTitle>
                    <span className="font-mono text-xs font-medium text-muted-foreground">
                        {formatCurrency(totalAmount)}
                    </span>
                </div>
            </CardHeader>

            <CardContent className="p-0 flex-1 overflow-hidden">
                {reports.length === 0 ? (
                    <div className="p-4">
                        <EmptyState
                            icon={Inbox}
                            title="Antrean Kosong"
                            description="Tidak ada laporan pembayaran yang cocok dengan kombinasi filter saat ini."
                            className="py-10"
                        />
                    </div>
                ) : (
                    <div className="h-[360px] min-w-0 overflow-y-auto 2xl:h-[calc(100vh-178px)]">
                        <div className="divide-y">
                            {reports.map((row) => {
                                const isSelected = row.id === selectedId;
                                const lockedOther = row.lock.locked && !row.lock.by_me;

                                return (
                                    <Button variant="ghost"
                                        key={row.id}
                                        type="button"
                                        onClick={() => onSelectReport(row.id)}
                                        className={cn(
                                            'min-w-0 max-w-full h-auto whitespace-normal rounded-none items-stretch flex w-full flex-col gap-2 px-4 py-3.5 text-left transition-colors cursor-pointer',
                                            isSelected
                                                ? 'bg-yellow-muted/45 border-l-2 border-l-yellow-deep'
                                                : 'hover:bg-muted/50'
                                        )}
                                    >
                                        <div className="flex min-w-0 flex-col items-start gap-1.5">
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-semibold">
                                                    {row.student_name}
                                                </div>
                                                <div className="truncate font-mono text-[11px] text-muted-foreground">
                                                    {row.report_code} • {row.student_identifier}
                                                </div>
                                            </div>
                                            <StatusBadge
                                                status={row.status}
                                                revisionCount={row.revision_count}
                                                compact
                                            />
                                        </div>

                                        <div className="flex min-w-0 w-full flex-col items-start gap-1 text-xs">
                                            <span className="block w-full min-w-0 truncate text-muted-foreground">
                                                {row.faculty_code} • {row.channel_name}
                                            </span>
                                            <span className="shrink-0 font-mono font-semibold tabular-nums">
                                                {formatCurrency(row.total_amount)}
                                            </span>
                                        </div>

                                        {(row.fraud_count > 0 || lockedOther) && (
                                            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                                                {row.fraud_count > 0 && (
                                                    <Badge
                                                        variant="destructive"
                                                        className="gap-1 px-1.5 py-0 text-[10px]"
                                                    >
                                                        <AlertTriangle className="size-3" />
                                                        <span>{row.fraud_count} Peringatan</span>
                                                    </Badge>
                                                )}
                                                {lockedOther && (
                                                    <Badge
                                                        variant="outline"
                                                        className="gap-1 border-yellow-deep/35 bg-yellow-muted/50 px-1.5 py-0 text-[10px] text-yellow-ink"
                                                    >
                                                        <Lock className="size-2.5" />
                                                        <span>
                                                            Diperiksa{' '}
                                                            {row.lock.staff_name?.split(' ')[0]}
                                                        </span>
                                                    </Badge>
                                                )}
                                            </div>
                                        )}
                                    </Button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
