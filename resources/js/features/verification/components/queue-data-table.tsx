import { AlertTriangle, Eye, Inbox, Lock } from 'lucide-react';
import { EmptyState } from '@/shared/components/empty-state';
import { StatusBadge } from '@/shared/components/status-badge';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import { formatCurrency } from '@/shared/lib/format';
import type { QueueRowDto } from '@/shared/types/domain';

interface QueueDataTableProps {
    reports: QueueRowDto[];
    onInspectReport: (reportId: number) => void;
}

export function QueueDataTable({ reports, onInspectReport }: QueueDataTableProps) {
    if (reports.length === 0) {
        return (
            <EmptyState
                icon={Inbox}
                title="Tidak Ada Laporan Ditemukan"
                description="Ubah kata kunci pencarian atau atur ulang filter untuk menampilkan data antrean."
            />
        );
    }

    return (
        <Card className="overflow-hidden py-0">
            <Table>
                <TableHeader className="bg-muted/40">
                    <TableRow>
                        <TableHead>Kode Lapor &amp; Tanggal</TableHead>
                        <TableHead>Mahasiswa dan Program Studi</TableHead>
                        <TableHead>Metode dan Referensi Transaksi</TableHead>
                        <TableHead className="whitespace-nowrap text-right">Nominal</TableHead>
                        <TableHead>Status &amp; Indikator</TableHead>
                        <TableHead className="whitespace-nowrap text-right">Aksi</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {reports.map((row) => (
                        <TableRow key={row.id}>
                            <TableCell>
                                <div className="font-mono text-xs font-semibold">
                                    {row.report_code}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                    {row.payment_date}
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="font-medium">{row.student_name}</div>
                                <div className="text-xs text-muted-foreground">
                                    <span className="font-mono">{row.student_identifier}</span> •{' '}
                                    {row.faculty_code} / {row.study_program}
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="text-xs font-medium">{row.channel_name}</div>
                                <div className="font-mono text-xs text-muted-foreground">
                                    {row.reference_number}
                                </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-right">
                                <div className="font-mono text-xs font-semibold">
                                    {formatCurrency(row.total_amount)}
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                    {row.items_count} rincian
                                </div>
                            </TableCell>
                            <TableCell>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <StatusBadge
                                        status={row.status}
                                        revisionCount={row.revision_count}
                                        compact
                                    />
                                    {row.fraud_count > 0 && (
                                        <Badge
                                            variant="destructive"
                                            className="gap-1 px-1.5 py-0 text-[10px]"
                                        >
                                            <AlertTriangle className="size-3" />
                                            <span>{row.fraud_count} Peringatan</span>
                                        </Badge>
                                    )}
                                    {row.lock.locked && !row.lock.by_me && (
                                        <Badge
                                            variant="outline"
                                            className="gap-1 px-1.5 py-0 text-[10px]"
                                        >
                                            <Lock className="size-2.5" />
                                            <span>{row.lock.staff_name?.split(' ')[0]}</span>
                                        </Badge>
                                    )}
                                </div>
                            </TableCell>
                            <TableCell className="whitespace-nowrap text-right">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="default"
                                    onClick={() => onInspectReport(row.id)}
                                >
                                    <Eye className="size-3.5" />
                                    <span>Periksa</span>
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </Card>
    );
}
