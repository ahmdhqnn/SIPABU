import { Head, Link, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    Clock,
    Eye,
    FileCheck2,
    Wallet,
} from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import {
    DailyTrendChart,
    type DailyTrendPoint,
} from '@/features/analytics/components/daily-trend-chart';
import {
    FacultyBreakdownCard,
    TopPaymentTypesCard,
    type FacultyStatItem,
    type PaymentTypeStatItem,
} from '@/features/analytics/components/breakdown-cards';
import { PageHeader } from '@/shared/components/page-header';
import { StatCard } from '@/shared/components/stat-card';
import { StatusBadge } from '@/shared/components/status-badge';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import { formatCurrency } from '@/shared/lib/format';
import type { ReportStatus, SharedPageProps } from '@/shared/types/domain';

interface PriorityQueueItem {
    id: number;
    report_code: string;
    student_name: string;
    student_identifier: string;
    faculty_code: string;
    study_program: string;
    total_amount: number;
    status: ReportStatus;
    revision_count: number;
    created_at: string;
    fraud_count: number;
}

interface DashboardPageProps {
    isAdmin: boolean;
    metrics: {
        todayCount: number;
        totalReports: number;
        pendingCount: number;
        revisedCount: number;
        fraudQueueCount: number;
        verifiedCount: number;
        verifiedAmount: number;
    };
    dailyTrend: DailyTrendPoint[];
    facultyBreakdown: FacultyStatItem[];
    topPaymentTypes: PaymentTypeStatItem[];
    priorityQueue: PriorityQueueItem[];
}

export default function Dashboard({
    isAdmin,
    metrics,
    dailyTrend,
    facultyBreakdown,
    topPaymentTypes,
    priorityQueue,
}: DashboardPageProps) {
    const { activePeriod } = usePage<SharedPageProps>().props;

    return (
        <>
            <Head title="Dashboard Analitik" />
            <StaffLayout activeNav="dashboard">
                <PageHeader
                    eyebrow="01 / RINGKASAN OPERASIONAL"
                    title="Dashboard Rekonsiliasi Keuangan"
                    description={`Ringkasan penerimaan dan verifikasi bukti pembayaran Bank BJB pada periode ${activePeriod?.name ?? 'aktif'}.`}
                    actions={
                        <Button asChild>
                            <Link href="/verifikasi">
                                <span>Buka Antrean ({metrics.pendingCount})</span>
                                <ArrowRight className="size-4" />
                            </Link>
                        </Button>
                    }
                />

                {/* Forma 4-Column Hairline KPI Strip */}
                <div className="grid grid-cols-1 border-y border-border sm:grid-cols-2 lg:grid-cols-4">
                    <StatCard
                        indexLabel="01"
                        title="Laporan Hari Ini"
                        value={metrics.todayCount}
                        description={`Total arsip: ${metrics.totalReports} slip`}
                        icon={FileCheck2}
                        trendTone="primary"
                        className="border-b border-border lg:border-b-0"
                    />
                    <StatCard
                        indexLabel="02"
                        title="Antrean Menunggu"
                        value={metrics.pendingCount}
                        description={`${metrics.revisedCount} Revisi • ${metrics.fraudQueueCount} Red Flag`}
                        icon={Clock}
                        trendTone="warning"
                        className="border-b border-border sm:border-l lg:border-b-0"
                    />
                    <StatCard
                        indexLabel="03"
                        title="Terverifikasi"
                        value={`${metrics.verifiedCount} / ${metrics.totalReports}`}
                        description="Target verifikasi < 30 detik/slip"
                        icon={CheckCircle2}
                        trendTone="success"
                        className="border-b border-border sm:border-b-0 lg:border-l"
                    />
                    <StatCard
                        indexLabel="04"
                        title="Nominal Terverifikasi"
                        value={formatCurrency(metrics.verifiedAmount)}
                        description="Siap rekonsiliasi mutasi Bank BJB"
                        icon={Wallet}
                        trendTone="primary"
                        className="border-border sm:border-l"
                    />
                </div>

                {/* Super Admin Full Analytics */}
                {isAdmin && (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 border-b border-border pb-6 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
                            <div className="lg:pr-6">
                                <DailyTrendChart data={dailyTrend} />
                            </div>
                            <div className="lg:pl-6">
                                <FacultyBreakdownCard items={facultyBreakdown} />
                            </div>
                        </div>
                        <TopPaymentTypesCard items={topPaymentTypes} />
                    </div>
                )}

                {/* Priority Queue Snapshot Table */}
                <Card className="overflow-hidden py-0 gap-0">
                    <CardHeader className="flex flex-row items-center justify-between border-b py-4">
                        <div>
                            <CardTitle className="text-base">
                                Antrean Prioritas &amp; Terbaru
                            </CardTitle>
                            <CardDescription className="text-xs">
                                Tiket berstatus Revisi Mandiri ditempatkan otomatis pada urutan
                                teratas
                            </CardDescription>
                        </div>
                        <Button variant="outline" size="sm" asChild>
                            <Link href="/verifikasi">Lihat Semua</Link>
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow>
                                    <TableHead>Kode Lapor</TableHead>
                                    <TableHead>Mahasiswa &amp; Prodi</TableHead>
                                    <TableHead className="text-right">Nominal</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {priorityQueue.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={5}
                                            className="h-24 text-center text-xs text-muted-foreground"
                                        >
                                            Seluruh antrean pembayaran telah selesai diverifikasi.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    priorityQueue.map((row) => (
                                        <TableRow key={row.id}>
                                            <TableCell>
                                                <div className="font-mono text-xs font-semibold">
                                                    {row.report_code}
                                                </div>
                                                <div className="text-[11px] text-muted-foreground">
                                                    {row.created_at}
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">{row.student_name}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    <span className="font-mono">
                                                        {row.student_identifier}
                                                    </span>{' '}
                                                    • {row.faculty_code} / {row.study_program}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right font-mono text-xs font-semibold">
                                                {formatCurrency(row.total_amount)}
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
                                                            <span>{row.fraud_count} Red Flag</span>
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" asChild>
                                                    <Link href={`/verifikasi/${row.id}`}>
                                                        <Eye className="size-3.5" />
                                                        <span>Periksa</span>
                                                    </Link>
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </StaffLayout>
        </>
    );
}
