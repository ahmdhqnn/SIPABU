import { DataPagination, type PaginatedData } from '@/shared/components/data-pagination';
import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { History, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { EmptyState } from '@/shared/components/empty-state';
import { PageHeader } from '@/shared/components/page-header';
import { StatusBadge } from '@/shared/components/status-badge';
import { AUDIT_ACTIONS, AUDIT_ACTION_LABELS } from '@/shared/constants/domain';
import { useDebouncedCallback } from '@/shared/hooks/use-debounced-callback';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import type { ReportLogDto, ReportStatus } from '@/shared/types/domain';

interface AuditLogsPageProps {
    logs: PaginatedData<ReportLogDto>;
    filters: {
        search: string;
        action: string;
    };
}

export default function AuditLogs({ logs, filters }: AuditLogsPageProps) {
    const [search, setSearch] = useState(filters?.search ?? '');
    const [action, setAction] = useState(filters?.action ?? '');

    const applyQuery = (nextSearch: string, nextAction: string) => {
        router.get(
            '/admin/audit-logs',
            {
                search: nextSearch.trim() || undefined,
                action: nextAction || undefined,
            },
            { preserveState: true, preserveScroll: true, replace: true }
        );
    };

    const debouncedApply = useDebouncedCallback((val: string) => {
        applyQuery(val, action);
    }, 280);

    return (
        <>
            <Head title="Riwayat Aktivitas" />
            <StaffLayout activeNav="audit">
                <PageHeader
                    title="Riwayat Aktivitas"
                    description="Telusuri pengiriman laporan, hasil pemeriksaan, perbaikan, dan perubahan keputusan petugas."
                    badge={
                        <Badge
                            variant="outline"
                            className="gap-1 border-yellow-deep/30 bg-yellow-muted/50 text-yellow-ink"
                        >
                            <ShieldCheck className="size-3.5 text-yellow-deep" />
                            <span>Riwayat tersimpan</span>
                        </Badge>
                    }
                />

                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:max-w-xs">
                        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                debouncedApply(e.target.value);
                            }}
                            placeholder="Cari kode lapor, pelaku, IP, catatan..."
                            className="pl-9 text-xs"
                        />
                    </div>

                    <Select
                        value={action || 'ALL_ACT'}
                        onValueChange={(val) => {
                            const nextAct = val === 'ALL_ACT' ? '' : val;
                            setAction(nextAct);
                            applyQuery(search, nextAct);
                        }}
                    >
                        <SelectTrigger className="w-44 text-xs">
                            <SelectValue placeholder="Semua Aksi" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL_ACT">Semua Aksi</SelectItem>
                            {AUDIT_ACTIONS.map((act) => (
                                <SelectItem key={AUDIT_ACTION_LABELS[act] ?? act} value={AUDIT_ACTION_LABELS[act] ?? act}>
                                    {AUDIT_ACTION_LABELS[act] ?? act}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {(search || action) && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                                setSearch('');
                                setAction('');
                                applyQuery('', '');
                            }}
                        >
                            <RotateCcw className="size-3.5" />
                            <span>Reset</span>
                        </Button>
                    )}
                </div>

                {logs.data.length === 0 ? (
                    <EmptyState
                        icon={History}
                        title="Tidak Ada Catatan Audit"
                        description="Belum ada log aktivitas yang cocok dengan kriteria pencarian saat ini."
                    />
                ) : (
                    <Card className="overflow-hidden py-0">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead>Waktu Kejadian</TableHead>
                                    <TableHead>Kode Lapor</TableHead>
                                    <TableHead>Pelaku Aksi</TableHead>
                                    <TableHead>Transisi Status</TableHead>
                                    <TableHead>Catatan Audit</TableHead>
                                    <TableHead>Alamat IP</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {logs.data.map((log) => (
                                    <TableRow key={log.id}>
                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                            {log.created_at}
                                        </TableCell>
                                        <TableCell>
                                            <Link
                                                href={`/verifikasi/${log.payment_report_id}`}
                                                className="font-mono text-xs font-semibold text-primary hover:underline"
                                            >
                                                {log.report_code}
                                            </Link>
                                        </TableCell>
                                        <TableCell>
                                            <div className="text-xs font-medium">
                                                {log.actor_name}
                                            </div>
                                            <div className="text-[11px] text-muted-foreground capitalize">
                                                {log.actor_type}
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex items-center gap-1.5 text-xs">
                                                <Badge variant="outline" className="text-[10px]">
                                                    {AUDIT_ACTION_LABELS[log.action] ?? log.action}
                                                </Badge>
                                                <span className="text-muted-foreground">&rarr;</span>
                                                <StatusBadge
                                                    status={log.new_status as ReportStatus}
                                                    compact
                                                />
                                            </div>
                                        </TableCell>
                                        <TableCell className="max-w-sm whitespace-normal text-xs text-muted-foreground">
                                            {log.notes || '—'}
                                        </TableCell>
                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                            {log.ip_address || '—'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <DataPagination page={logs} />
                    </Card>
                )}
            </StaffLayout>
        </>
    );
}
