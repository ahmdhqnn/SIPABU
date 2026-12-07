import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, FilePlus2, Printer, SearchCheck } from 'lucide-react';
import { PublicLayout } from '@/layouts/public-layout';
import { CopyButton } from '@/shared/components/copy-button';
import { StatusBadge } from '@/shared/components/status-badge';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Separator } from '@/shared/ui/separator';
import { formatCurrency } from '@/shared/lib/format';
import type { PublicReportDto } from '@/shared/types/domain';

interface ReportSuccessPageProps {
    report: PublicReportDto;
    qrSvg: string;
}

export default function ReportSuccess({ report, qrSvg }: ReportSuccessPageProps) {
    return (
        <>
            <Head title={`Bukti Lapor ${report.report_code}`} />
            <PublicLayout activeNav="lapor">
                <div className="mx-auto max-w-2xl space-y-6">
                    <Card className="overflow-hidden">
                        <CardHeader className="ambient-yellow-subtle border-b border-border text-center sm:text-left">
                            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
                                <div className="flex flex-col items-center gap-3 sm:flex-row">
                                    <div className="flex size-10 items-center justify-center rounded-full bg-yellow-muted text-yellow-ink">
                                        <CheckCircle2 className="size-5" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-lg">
                                            Kartu Bukti Lapor Digital
                                        </CardTitle>
                                        <CardDescription className="text-xs">
                                            Laporan pembayaran Anda telah masuk antrean verifikasi
                                            Bagian Keuangan UNSAP
                                        </CardDescription>
                                    </div>
                                </div>
                                <StatusBadge status={report.status} />
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6 pt-6">
                            {/* Report Code & QR Box */}
                            <div className="flex flex-col items-center justify-between gap-4 rounded-md border border-border bg-muted/20 p-5 sm:flex-row">
                                <div className="space-y-2 text-center sm:text-left">
                                    <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                                        Kode Lapor Unik (Simpan untuk Cek Status)
                                    </div>
                                    <div className="font-mono text-2xl font-bold tracking-tight text-foreground">
                                        {report.report_code}
                                    </div>
                                    <CopyButton
                                        value={report.report_code}
                                        label="Salin Kode Lapor"
                                        copiedLabel="Kode Tersalin"
                                        className="no-print"
                                    />
                                </div>

                                <div className="flex flex-col items-center rounded-md border border-border bg-white p-2.5">
                                    <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
                                    <span className="mt-1 font-mono text-[10px] font-medium text-neutral-500">
                                        Pindai Lacak Cepat
                                    </span>
                                </div>
                            </div>

                            {/* Metadata Grid */}
                            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                                <div className="rounded-md border border-border p-3">
                                    <div className="text-xs text-muted-foreground">Mahasiswa</div>
                                    <div className="mt-0.5 font-semibold">{report.student_name}</div>
                                    <div className="font-mono text-xs text-muted-foreground">
                                        {report.identifier_type}: {report.student_identifier}
                                    </div>
                                </div>
                                <div className="rounded-md border border-border p-3">
                                    <div className="text-xs text-muted-foreground">
                                        Fakultas / Program Studi
                                    </div>
                                    <div className="mt-0.5 font-semibold">
                                        {report.faculty_code} — {report.study_program} ({report.degree})
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        Periode {report.academic_period}
                                    </div>
                                </div>
                                <div className="rounded-md border border-border p-3">
                                    <div className="text-xs text-muted-foreground">
                                        Kanal &amp; Nomor Referensi BJB
                                    </div>
                                    <div className="mt-0.5 font-medium">{report.channel_name}</div>
                                    <div className="font-mono text-xs text-muted-foreground">
                                        {report.reference_number}
                                    </div>
                                </div>
                                <div className="rounded-md border border-border p-3">
                                    <div className="text-xs text-muted-foreground">
                                        Tanggal Bayar &amp; Arsip Slip
                                    </div>
                                    <div className="mt-0.5 font-medium">{report.payment_date}</div>
                                    <div className="text-xs text-muted-foreground">
                                        Private Storage ({report.slip_file_size_kb} KB)
                                    </div>
                                </div>
                            </div>

                            {/* Itemized Breakdown */}
                            <div className="space-y-2.5">
                                <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                    Rincian Item Pembayaran ({report.items.length})
                                </div>
                                <div className="overflow-hidden rounded-md border border-border divide-y">
                                    {report.items.map((item) => (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                                        >
                                            <div>
                                                <div className="font-medium">{item.payment_type}</div>
                                                {item.notes && (
                                                    <div className="text-xs text-muted-foreground">
                                                        {item.notes}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="font-mono font-medium">
                                                {formatCurrency(item.amount)}
                                            </div>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between bg-yellow-muted/35 px-4 py-3">
                                        <span className="text-sm font-semibold text-foreground">
                                            Total Nominal Dilaporkan
                                        </span>
                                        <span className="font-mono text-base font-bold tabular-nums text-foreground">
                                            {formatCurrency(report.total_amount)}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <Separator className="no-print" />
                        </CardContent>

                        <CardFooter className="no-print flex flex-wrap justify-between gap-2">
                            <Button variant="outline" asChild>
                                <Link href="/lapor">
                                    <FilePlus2 className="size-4" />
                                    <span>Lapor Slip Lain</span>
                                </Link>
                            </Button>
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="secondary"
                                    onClick={() => window.print()}
                                >
                                    <Printer className="size-4" />
                                    <span>Cetak / Simpan PDF</span>
                                </Button>
                                <Button asChild>
                                    <Link
                                        href={`/cek-status?code=${encodeURIComponent(report.report_code)}&identifier=${encodeURIComponent(report.student_identifier)}`}
                                    >
                                        <SearchCheck className="size-4" />
                                        <span>Pantau Status Verifikasi</span>
                                    </Link>
                                </Button>
                            </div>
                        </CardFooter>
                    </Card>
                </div>
            </PublicLayout>
        </>
    );
}
