import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, CheckCircle2, Printer } from 'lucide-react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Card, CardContent } from '@/shared/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import { formatCurrency } from '@/shared/lib/format';
import type { PublicReportDto } from '@/shared/types/domain';

interface VerificationCertificatePageProps {
    report: PublicReportDto;
    qrSvg: string;
}

export default function VerificationCertificate({
    report,
    qrSvg,
}: VerificationCertificatePageProps) {
    return (
        <>
            <Head title={`Bukti Verifikasi ${report.report_code}`} />
            <div className="min-h-screen bg-background px-4 py-8">
                {/* Action Toolbar (Hidden when printing) */}
                <div className="no-print mx-auto mb-5 flex max-w-3xl items-center justify-between gap-3">
                    <Button variant="outline" size="sm" asChild>
                        <Link
                            href={`/cek-status?code=${encodeURIComponent(report.report_code)}`}
                        >
                            <ArrowLeft className="size-4" />
                            <span>Kembali ke Pelacakan</span>
                        </Link>
                    </Button>
                    <Button type="button" size="sm" onClick={() => window.print()}>
                        <Printer className="size-4" />
                        <span>Cetak / Simpan PDF</span>
                    </Button>
                </div>

                {/* Official Editorial Certificate Sheet */}
                <Card className="mx-auto max-w-3xl gap-0 overflow-hidden rounded-lg border border-neutral-200 bg-white py-0 text-neutral-950">
                    {/* Institutional Header with Soft Yellow Atmosphere */}
                    <div className="ambient-yellow-subtle border-b border-neutral-200 px-6 py-6 sm:px-8">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3.5">
                                <img
                                    src="/assets/logo/unsap_logo.png"
                                    alt="Logo Universitas Sebelas April"
                                    className="size-12 shrink-0 object-contain"
                                />
                                <div>
                                    <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-600">
                                        Bagian Keuangan • Universitas Sebelas April Sumedang
                                    </div>
                                    <h1 className="mt-0.5 text-xl font-semibold tracking-tight text-neutral-950 sm:text-2xl">
                                        Bukti Verifikasi Pembayaran Digital
                                    </h1>
                                </div>
                            </div>
                            <Badge className="hidden bg-neutral-950 font-mono text-[10px] tracking-wider text-white hover:bg-neutral-950 sm:inline-flex">
                                HASIL VERIFIKASI
                            </Badge>
                        </div>
                    </div>
                    <div className="h-[2px] bg-yellow-bright" />

                    <CardContent className="space-y-6 p-6 sm:p-8">
                        <p className="text-xs text-neutral-600">Dokumen ini mencatat pemeriksaan bukti pembayaran oleh petugas. Status tagihan dan akses KRS mengikuti pencatatan SIAKAD kampus.</p>
                        {/* Code, Stamp, and Verification QR */}
                        <div className="flex flex-col justify-between gap-4 border-b border-neutral-200 pb-6 sm:flex-row sm:items-center">
                            <div className="space-y-2">
                                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-500">
                                    Kode Lapor
                                </div>
                                <div className="font-mono text-2xl font-bold text-neutral-950">
                                    {report.report_code}
                                </div>
                                <div className="inline-flex items-center gap-1.5 rounded-md border border-yellow-deep/40 bg-yellow-muted/70 px-3 py-1 text-xs font-semibold text-yellow-ink">
                                    <CheckCircle2 className="size-3.5 text-yellow-deep" />
                                    <span>BUKTI DIPERIKSA / BAGIAN KEUANGAN UNSAP</span>
                                </div>
                            </div>

                            <div className="flex flex-col items-center self-start rounded-md border border-neutral-200 bg-white p-3 text-center sm:self-auto">
                                <div dangerouslySetInnerHTML={{ __html: qrSvg }} />
                                <span className="mt-1 font-mono text-[10px] font-medium text-neutral-500">
                                    Pindai untuk cek status
                                </span>
                            </div>
                        </div>

                        {/* Student & Bank Details */}
                        <div className="grid grid-cols-1 gap-4 border-y border-neutral-200 py-4 text-xs sm:grid-cols-2">
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Nama &amp; Identitas Mahasiswa
                                </span>
                                <div className="mt-0.5 font-semibold text-neutral-950">
                                    {report.student_name} ({report.student_identifier})
                                </div>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Fakultas / Program Studi
                                </span>
                                <div className="mt-0.5 font-semibold text-neutral-950">
                                    {report.faculty_code} — {report.study_program} ({report.degree})
                                </div>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Periode Akademik
                                </span>
                                <div className="mt-0.5 font-semibold text-neutral-950">
                                    {report.academic_period}
                                </div>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Metode, Bank Tujuan, dan Referensi
                                </span>
                                <div className="mt-0.5 font-mono font-semibold text-neutral-950">
                                    {report.channel_name} • {report.reference_number}
                                </div>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Tanggal Pembayaran
                                </span>
                                <div className="mt-0.5 font-semibold text-neutral-950">
                                    {report.payment_date}
                                </div>
                            </div>
                            <div>
                                <span className="font-mono text-[10px] uppercase tracking-wider text-neutral-500">
                                    Petugas &amp; Waktu Verifikasi
                                </span>
                                <div className="mt-0.5 font-semibold text-neutral-950">
                                    {report.verifier_name} ({report.verified_at})
                                </div>
                            </div>
                        </div>

                        {/* Itemized Table */}
                        <div className="overflow-hidden rounded-md border border-neutral-200">
                            <Table>
                                <TableHeader className="bg-neutral-50">
                                    <TableRow className="border-neutral-200 hover:bg-transparent">
                                        <TableHead className="font-semibold text-neutral-700">
                                            Jenis Pembayaran
                                        </TableHead>
                                        <TableHead className="font-semibold text-neutral-700">
                                            Keterangan
                                        </TableHead>
                                        <TableHead className="text-right font-semibold text-neutral-700">
                                            Nominal
                                        </TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {report.items.map((item) => (
                                        <TableRow
                                            key={item.id}
                                            className="border-neutral-200 hover:bg-transparent"
                                        >
                                            <TableCell className="font-medium text-neutral-950">
                                                {item.payment_type}
                                            </TableCell>
                                            <TableCell className="text-xs text-neutral-600">
                                                {item.notes || '—'}
                                            </TableCell>
                                            <TableCell className="text-right font-mono font-medium tabular-nums text-neutral-950">
                                                {formatCurrency(item.amount)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                                <TableFooter className="border-neutral-200 bg-neutral-50">
                                    <TableRow className="hover:bg-transparent">
                                        <TableCell
                                            colSpan={2}
                                            className="font-semibold text-neutral-950"
                                        >
                                            TOTAL NOMINAL LAPORAN DISETUJUI
                                        </TableCell>
                                        <TableCell className="text-right font-mono text-base font-bold tabular-nums text-neutral-950">
                                            {formatCurrency(report.total_amount)}
                                        </TableCell>
                                    </TableRow>
                                </TableFooter>
                            </Table>
                        </div>

                        {/* Verification note */}
                        <div className="border-t border-neutral-200 pt-4 font-mono text-[11px] leading-relaxed text-neutral-500">
                            <div className="font-sans">
                                Dokumen ini dibuat oleh SIGAP Universitas Sebelas April berdasarkan laporan yang disetujui petugas.
                                Pindai kode QR dan masukkan NIM atau nomor pendaftaran PMB untuk memeriksa status terbaru.
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
