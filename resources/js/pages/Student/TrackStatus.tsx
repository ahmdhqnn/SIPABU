import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertCircle,
    CheckCircle2,
    Download,
    Edit3,
    RefreshCw,
    Search,
    Sparkles,
} from 'lucide-react';
import { PublicLayout } from '@/layouts/public-layout';
import { RevisionFormCard } from '@/features/student-portal/components/revision-form-card';
import { ReportTimeline } from '@/features/student-portal/components/report-timeline';
import { FormField } from '@/shared/components/form-field';
import { PageHeader } from '@/shared/components/page-header';
import { StatusBadge } from '@/shared/components/status-badge';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { cn } from '@/shared/lib/cn';
import { formatCurrency } from '@/shared/lib/format';
import type { PublicReportDto, ReportStatus } from '@/shared/types/domain';

interface DemoTicketShortcut {
    report_code: string;
    student_identifier: string;
    student_name: string;
    status: ReportStatus;
    total_amount: number;
}

interface TrackStatusPageProps {
    query: {
        code: string;
        identifier: string;
    };
    report: PublicReportDto | null;
    qrSvg: string | null;
    notFound: boolean;
    demoTickets: DemoTicketShortcut[];
}

export default function TrackStatus({
    query,
    report,
    notFound,
    demoTickets,
}: TrackStatusPageProps) {
    const [code, setCode] = useState(query?.code ?? '');
    const [identifier, setIdentifier] = useState(query?.identifier ?? '');
    const [showRevision, setShowRevision] = useState(false);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/cek-status', {
            code: code.trim(),
            identifier: identifier.trim(),
        });
    };

    const handleQuickTicket = (ticket: DemoTicketShortcut) => {
        setCode(ticket.report_code);
        setIdentifier(ticket.student_identifier);
        router.get('/cek-status', {
            code: ticket.report_code,
            identifier: ticket.student_identifier,
        });
    };

    return (
        <>
            <Head title="Cek Status & Revisi Mandiri" />
            <PublicLayout activeNav="lacak">
                <div className="mx-auto max-w-4xl space-y-8">
                    <PageHeader
                        eyebrow="03 / PELACAKAN & REVISI MANDIRI"
                        title="Pelacakan Status & Revisi Mandiri"
                        description="Masukkan kombinasi Kode Lapor dan NIM atau Nomor Pendaftaran PMB untuk memeriksa status verifikasi."
                    />

                    {/* Hairline Search Bar */}
                    <form
                        onSubmit={handleSearch}
                        className="grid grid-cols-1 items-end gap-4 border-y border-border py-5 sm:grid-cols-[1fr_1fr_auto]"
                    >
                        <FormField label="Kode Lapor" htmlFor="track-code" required>
                            <Input
                                id="track-code"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Contoh: SPB-20261-849190"
                                className="font-mono"
                                required
                            />
                        </FormField>
                        <FormField
                            label="NIM / Nomor Pendaftaran PMB"
                            htmlFor="track-identifier"
                            required
                        >
                            <Input
                                id="track-identifier"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                placeholder="Contoh: 240660121045"
                                className="font-mono"
                                required
                            />
                        </FormField>
                        <Button type="submit" size="default" className="w-full sm:w-auto">
                            <Search className="size-4" />
                            <span>Lacak Tiket</span>
                        </Button>
                    </form>

                    {/* Not Found Alert */}
                    {notFound && (
                        <Alert variant="destructive">
                            <AlertCircle className="size-4" />
                            <AlertTitle>Laporan Tidak Ditemukan</AlertTitle>
                            <AlertDescription>
                                Kombinasi <strong>Kode Lapor</strong> dan{' '}
                                <strong>NIM / Nomor Pendaftaran PMB</strong> tidak cocok. Periksa
                                kembali penulisan tanpa spasi berlebih.
                            </AlertDescription>
                        </Alert>
                    )}

                    {/* Local Dev Quick Demo Shortcuts */}
                    {!report && demoTickets && demoTickets.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <Sparkles className="size-3.5 text-yellow-deep" />
                                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                                    Pintasan Tiket Demo Lokal
                                </span>
                            </div>
                            <Card className="grid grid-cols-1 gap-0 overflow-hidden rounded-md py-0 sm:grid-cols-2">
                                {demoTickets.map((t, idx) => {
                                    const smLastRowStart =
                                        demoTickets.length - (demoTickets.length % 2 || 2);
                                    return (
                                        <button
                                            key={t.report_code}
                                            type="button"
                                            onClick={() => handleQuickTicket(t)}
                                            className={cn(
                                                'flex cursor-pointer items-center justify-between gap-3 border-border bg-transparent px-4 py-3.5 text-left transition-colors hover:bg-yellow-muted/30 focus-visible:bg-yellow-muted/35 focus-visible:outline-none',
                                                idx < demoTickets.length - 1 && 'border-b',
                                                idx >= smLastRowStart && 'sm:border-b-0',
                                                idx % 2 === 0 && 'sm:border-r'
                                            )}
                                        >
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-medium text-foreground">
                                                    {t.student_name}
                                                </div>
                                                <div className="truncate font-mono text-xs text-muted-foreground">
                                                    {t.report_code} • {t.student_identifier}
                                                </div>
                                            </div>
                                            <StatusBadge status={t.status} compact />
                                        </button>
                                    );
                                })}
                            </Card>
                        </div>
                    )}

                    {/* Found Report Detail */}
                    {report && (
                        <div className="space-y-6">
                            {/* Verified Banner */}
                            {report.status === 'VERIFIED' && (
                                <Alert variant="success">
                                    <CheckCircle2 className="size-4" />
                                    <AlertTitle>
                                        Pembayaran Telah Terverifikasi Resmi oleh Bagian Keuangan
                                        UNSAP
                                    </AlertTitle>
                                    <AlertDescription className="space-y-3 pt-1">
                                        <p className="text-xs">
                                            Diverifikasi oleh <strong>{report.verifier_name}</strong>{' '}
                                            pada {report.verified_at}. Silakan unduh Bukti Verifikasi
                                            Digital ber-QR resmi di bawah ini.
                                        </p>
                                        <Button size="sm" asChild>
                                            <Link
                                                href={`/bukti-verifikasi/${encodeURIComponent(report.report_code)}/download?identifier=${encodeURIComponent(report.student_identifier)}`}
                                            >
                                                <Download className="size-4" />
                                                <span>Buka &amp; Unduh Bukti Verifikasi Digital</span>
                                            </Link>
                                        </Button>
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Rejected Banner + Self Revision Trigger */}
                            {report.status === 'REJECTED' && (
                                <Alert variant="destructive">
                                    <AlertCircle className="size-4" />
                                    <AlertTitle>
                                        Laporan Ditolak — Perlu Perbaikan (Revisi{' '}
                                        {report.revision_count}/{report.max_revisions})
                                    </AlertTitle>
                                    <AlertDescription className="space-y-3 pt-1">
                                        <p className="text-xs font-medium text-foreground">
                                            Alasan Petugas: {report.rejection_reason}
                                        </p>
                                        {report.revision_count < report.max_revisions ? (
                                            !showRevision && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => setShowRevision(true)}
                                                >
                                                    <Edit3 className="size-4" />
                                                    <span>Perbaiki &amp; Unggah Ulang Sekarang</span>
                                                </Button>
                                            )
                                        ) : (
                                            <p className="text-xs font-semibold">
                                                Batas maksimal 3 kali revisi mandiri telah tercapai.
                                                Silakan hubungi Loket Bagian Keuangan UNSAP.
                                            </p>
                                        )}
                                    </AlertDescription>
                                </Alert>
                            )}

                            {/* Revised Priority Banner */}
                            {report.status === 'REVISED' && (
                                <Alert variant="warning">
                                    <RefreshCw className="size-4" />
                                    <AlertTitle>Dalam Antrean Prioritas Petugas</AlertTitle>
                                    <AlertDescription className="text-xs">
                                        Revisi ke-{report.revision_count} Anda telah diterima dan
                                        ditempatkan di urutan atas antrean verifikator.
                                    </AlertDescription>
                                </Alert>
                            )}

                            {showRevision && report.status === 'REJECTED' && (
                                <RevisionFormCard
                                    report={report}
                                    onCancel={() => setShowRevision(false)}
                                    onSuccess={() => setShowRevision(false)}
                                />
                            )}

                            {/* Border-Minimal Two-Column Ledger & Timeline */}
                            <div className="grid grid-cols-1 gap-8 border-t border-border pt-6 lg:grid-cols-[1.2fr_0.8fr] lg:gap-0 lg:divide-x lg:divide-border">
                                {/* Report Ledger */}
                                <div className="space-y-5 lg:pr-8">
                                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
                                        <div>
                                            <div className="font-mono text-xs font-semibold text-yellow-deep">
                                                {report.report_code}
                                            </div>
                                            <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground">
                                                {report.student_name}
                                            </h2>
                                            <p className="text-xs text-muted-foreground">
                                                {report.student_identifier} ({report.identifier_type}
                                                ) • {report.faculty_code} / {report.study_program}
                                            </p>
                                        </div>
                                        <StatusBadge
                                            status={report.status}
                                            revisionCount={report.revision_count}
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 text-xs">
                                        <div>
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                                Kanal Bank BJB
                                            </span>
                                            <div className="mt-0.5 font-medium text-foreground">
                                                {report.channel_name}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                                Tanggal Bayar
                                            </span>
                                            <div className="mt-0.5 font-medium text-foreground">
                                                {report.payment_date}
                                            </div>
                                        </div>
                                        <div className="col-span-2">
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
                                                Nomor Referensi / Validasi BJB
                                            </span>
                                            <div className="mt-0.5 font-mono font-medium text-foreground">
                                                {report.reference_number}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="divide-y divide-border border-y border-border">
                                        {report.items.map((item) => (
                                            <div
                                                key={item.id}
                                                className="flex items-center justify-between gap-3 py-3 text-xs"
                                            >
                                                <div>
                                                    <div className="font-medium text-foreground">
                                                        {item.payment_type}
                                                    </div>
                                                    {item.notes && (
                                                        <div className="text-muted-foreground">
                                                            {item.notes}
                                                        </div>
                                                    )}
                                                </div>
                                                <span className="font-mono font-medium tabular-nums">
                                                    {formatCurrency(item.amount)}
                                                </span>
                                            </div>
                                        ))}
                                        <div className="flex items-center justify-between bg-yellow-muted/35 px-3 py-3 text-sm">
                                            <span className="font-medium text-foreground">
                                                Total Slip
                                            </span>
                                            <span className="font-mono font-bold tabular-nums text-foreground">
                                                {formatCurrency(report.total_amount)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Audit Timeline */}
                                <div className="space-y-4 lg:pl-8">
                                    <div className="border-b border-border pb-4">
                                        <div className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                                            AUDIT LOG
                                        </div>
                                        <h3 className="mt-1 text-base font-semibold tracking-tight text-foreground">
                                            Linimasa Status
                                        </h3>
                                        <p className="text-xs text-muted-foreground">
                                            Catatan transisi resmi yang tercatat permanen
                                        </p>
                                    </div>
                                    <ReportTimeline logs={report.logs ?? []} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </PublicLayout>
        </>
    );
}
