import { useEffect, useState } from 'react';
import { Link, router, useForm } from '@inertiajs/react';
import {
    CheckCircle2,
    ExternalLink,
    Lock,
    ShieldAlert,
    Unlock,
    XCircle,
} from 'lucide-react';
import { ReportTimeline } from '@/features/student-portal/components/report-timeline';
import { CopyButton } from '@/shared/components/copy-button';
import { FormField } from '@/shared/components/form-field';
import { StatusBadge } from '@/shared/components/status-badge';
import { QUICK_REJECTION_REASONS } from '@/shared/constants/domain';
import { useCountdown } from '@/shared/hooks/use-countdown';
import { Alert, AlertDescription } from '@/shared/ui/alert';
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
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { Separator } from '@/shared/ui/separator';
import { Checkbox } from '@/shared/ui/checkbox';
import { Textarea } from '@/shared/ui/textarea';
import { formatCurrency } from '@/shared/lib/format';
import { cn } from '@/shared/lib/cn';
import type { InspectorReportDto } from '@/shared/types/domain';

interface VerificationDecisionCardProps {
    report: InspectorReportDto;
    isAdmin: boolean;
}

export function VerificationDecisionCard({
    report,
    isAdmin,
}: VerificationDecisionCardProps) {
    const [selectedReasons, setSelectedReasons] = useState<string[]>([]);
    const [bankChecked, setBankChecked] = useState(false);
    const [customNote, setCustomNote] = useState<string>('');
    const [submittingAction, setSubmittingAction] = useState<boolean>(false);
    const [overrideOpen, setOverrideOpen] = useState<boolean>(false);

    const overrideForm = useForm({ reason: '' });
    const countdown = useCountdown(report.lock.expires_at_ms);

    useEffect(() => {
        setSelectedReasons([]);
        setCustomNote('');
        setBankChecked(false);
    }, [report.id, report.revision_count, report.status]);

    const isActionable = report.status === 'PENDING' || report.status === 'REVISED';
    const lockedByOther = report.lock.locked && !report.lock.by_me && !countdown.isExpired;
    const lockedByMe = report.lock.locked && report.lock.by_me && !countdown.isExpired;

    const toggleQuickReason = (reason: string) => {
        setSelectedReasons((prev) =>
            prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
        );
    };

    const combinedRejectReason = [
        ...selectedReasons,
        customNote.trim() ? customNote.trim() : '',
    ]
        .filter(Boolean)
        .join('; ');

    const handleAcquireLock = () => {
        router.post(`/verifikasi/${report.id}/lock`, {}, { preserveScroll: true });
    };

    const handleReleaseLock = () => {
        router.post(`/verifikasi/${report.id}/release`, {}, { preserveScroll: true });
    };

    const handleApprove = () => {
        setSubmittingAction(true);
        router.post(
            `/verifikasi/${report.id}/approve`,
            { bank_checked: bankChecked, revision_count: report.revision_count },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAction(false),
            }
        );
    };

    const handleReject = () => {
        if (combinedRejectReason.length < 5) return;
        setSubmittingAction(true);
        router.post(
            `/verifikasi/${report.id}/reject`,
            { rejection_reason: combinedRejectReason, revision_count: report.revision_count },
            {
                preserveScroll: true,
                onFinish: () => setSubmittingAction(false),
            }
        );
    };

    const handleOverrideSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        overrideForm.post(`/verifikasi/${report.id}/override`, {
            preserveScroll: true,
            onSuccess: () => {
                setOverrideOpen(false);
                overrideForm.reset();
            },
        });
    };

    return (
        <div className="space-y-4">
            {/* Student Identity & Itemized Ledger */}
            <Card className="py-5 gap-4">
                <CardHeader className="pb-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="font-mono text-sm font-bold text-yellow-deep">
                                    {report.report_code}
                                </span>
                                <Badge variant="outline" className="font-mono text-[10px]">
                                    {report.academic_period_code}
                                </Badge>
                            </div>
                            <CardTitle className="mt-1 text-base">{report.student_name}</CardTitle>
                            <CardDescription className="text-xs">
                                <span className="font-mono">{report.student_identifier}</span> (
                                {report.identifier_type}) • {report.faculty_code} /{' '}
                                {report.study_program}
                            </CardDescription>
                        </div>
                        <StatusBadge
                            status={report.status}
                            revisionCount={report.revision_count}
                        />
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                    {/* Ticket Lock Control Strip */}
                    {isActionable && (
                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-muted/40 px-3 py-2 text-xs">
                            {lockedByMe ? (
                                <>
                                    <div className="flex items-center gap-1.5 text-muted-foreground">
                                        <Lock className="size-3.5 text-primary" />
                                        <span>
                                            Dikunci atas nama Anda •{' '}
                                            <strong className="font-mono text-foreground">
                                                {countdown.formatted}
                                            </strong>
                                        </span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs"
                                        onClick={handleReleaseLock}
                                    >
                                        <Unlock className="size-3" />
                                        <span>Akhiri Pemeriksaan</span>
                                    </Button>
                                </>
                            ) : lockedByOther ? (
                                <>
                                    <div className="flex items-center gap-1.5 text-destructive font-medium">
                                        <Lock className="size-3.5" />
                                        <span>
                                            Diperiksa {report.lock.staff_name} (
                                            <span className="font-mono">{countdown.formatted}</span>)
                                        </span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span className="text-muted-foreground">
                                        Laporan siap diperiksa
                                    </span>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-xs"
                                        onClick={handleAcquireLock}
                                    >
                                        <Lock className="size-3" />
                                        <span>Mulai Pemeriksaan</span>
                                    </Button>
                                </>
                            )}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 rounded-lg border p-3 text-xs">
                        <div>
                            <span className="text-muted-foreground">Tujuan yang dipilih pelapor</span>
                            <div className="mt-0.5 font-medium">{report.channel_name}</div>
                            {report.channel_snapshot ? (
                                <div className="mt-1 break-words text-muted-foreground">
                                    {report.channel_snapshot.bank_name} · {report.channel_snapshot.account_number} · {report.channel_snapshot.account_holder}
                                </div>
                            ) : (
                                <div className="mt-1 text-muted-foreground">
                                    Rekening tujuan saat laporan dikirim belum tercatat dalam sistem. Cocokkan langsung dengan bukti transaksi dan mutasi bank.
                                </div>
                            )}
                        </div>
                        <div>
                            <span className="text-muted-foreground">Tanggal Bayar</span>
                            <div className="mt-0.5 font-medium">{report.payment_date}</div>
                        </div>
                        <div className="col-span-2 flex items-center justify-between gap-2 border-t pt-2.5">
                            <div className="min-w-0">
                                <span className="text-muted-foreground">No. Referensi Transaksi</span>
                                <div className="truncate font-mono font-semibold">
                                    {report.reference_number}
                                </div>
                            </div>
                            <CopyButton value={report.reference_number} />
                        </div>
                    </div>

                    {/* Itemized Pos Biaya */}
                    <div className="space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                            Rincian Pos Biaya ({report.items.length} Item)
                        </div>
                        <div className="rounded-lg border divide-y text-xs">
                            {report.items.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-2 px-3 py-2"
                                >
                                    <div>
                                        <span className="font-medium">{item.payment_type}</span>
                                        {item.notes && (
                                            <span className="text-muted-foreground">
                                                {' '}
                                                — {item.notes}
                                            </span>
                                        )}
                                    </div>
                                    <span className="font-mono font-medium">
                                        {formatCurrency(item.amount)}
                                    </span>
                                </div>
                            ))}
                            <div className="flex items-center justify-between bg-yellow-muted/40 px-3 py-2.5">
                                <span className="font-semibold text-foreground">
                                    Total Nominal Slip
                                </span>
                                <span className="font-mono text-base font-bold tabular-nums text-foreground">
                                    {formatCurrency(report.total_amount)}
                                </span>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Verification Action Card */}
            <Card className="py-5 gap-4">
                <CardHeader className="pb-0">
                    <CardTitle className="text-sm">Keputusan Verifikator</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {isActionable ? (
                        lockedByOther ? (
                            <Alert variant="warning">
                                <Lock className="size-4" />
                                <AlertDescription className="text-xs">
                                    Laporan sedang diperiksa oleh{' '}
                                    <strong>{report.lock.staff_name}</strong>. Tunggu hingga petugas melepas kunci atau waktunya habis.
                                </AlertDescription>
                            </Alert>
                        ) : (
                            <>
                                <label className="flex items-start gap-2 text-xs leading-relaxed">
                                    <Checkbox disabled={submittingAction} checked={bankChecked} onCheckedChange={(value) => setBankChecked(value === true)} />
                                    Saya sudah mencocokkan identitas, rincian, nominal, dan referensi bukti dengan mutasi bank.
                                </label>
                                <Button
                                    type="button"
                                    size="lg"
                                    className="w-full"
                                    disabled={submittingAction || !bankChecked}
                                    onClick={handleApprove}
                                >
                                    <CheckCircle2 className="size-4" />
                                    <span>Setujui Pembayaran</span>
                                </Button>

                                <Separator />

                                <div className="space-y-3">
                                    <div className="text-xs font-medium text-muted-foreground">
                                        Pilih alasan permintaan perbaikan:
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {QUICK_REJECTION_REASONS.map((reason) => {
                                            const active = selectedReasons.includes(reason);
                                            return (
                                                <Button variant="ghost"
                                                    key={reason}
                                                    disabled={submittingAction}
                                                    aria-pressed={active}
                                                    type="button"
                                                    onClick={() => toggleQuickReason(reason)}
                                                    className={cn(
                                                        'rounded-md border px-2.5 py-1 text-xs transition-colors cursor-pointer',
                                                        active
                                                            ? 'border-destructive bg-destructive text-white font-medium'
                                                            : 'bg-background hover:bg-muted text-foreground'
                                                    )}
                                                >
                                                    {reason}
                                                </Button>
                                            );
                                        })}
                                    </div>
                                    <Textarea
                                        disabled={submittingAction}
                                        aria-label="Catatan perbaikan untuk mahasiswa"
                                        rows={2}
                                        value={customNote}
                                        onChange={(e) => setCustomNote(e.target.value)}
                                        placeholder="Tambahkan catatan spesifik untuk mahasiswa (opsional jika alasan telah dipilih)..."
                                        className="text-xs"
                                    />
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        className="w-full"
                                        disabled={
                                            submittingAction || combinedRejectReason.length < 5
                                        }
                                        onClick={handleReject}
                                    >
                                        <XCircle className="size-4" />
                                        <span>Minta Perbaikan</span>
                                    </Button>
                                </div>
                            </>
                        )
                    ) : (
                        <div className="space-y-3 text-xs">
                            <div className="rounded-lg border bg-muted/30 p-3">
                                <div>
                                    Diproses oleh{' '}
                                    <strong>{report.verifier_name ?? 'Petugas'}</strong> pada{' '}
                                    <span className="font-mono">{report.verified_at ?? '—'}</span>
                                </div>
                                {report.rejection_reason && (
                                    <div className="mt-1.5 font-medium text-destructive">
                                        Alasan: {report.rejection_reason}
                                    </div>
                                )}
                            </div>

                            {report.status === 'VERIFIED' && (
                                <div className="flex flex-wrap gap-2">
                                    <Button variant="outline" size="sm" asChild>
                                        <Link
                                            href={`/bukti-verifikasi/${encodeURIComponent(report.report_code)}/download`}
                                        >
                                            <ExternalLink className="size-3.5" />
                                            <span>Lihat Bukti Verifikasi Digital</span>
                                        </Link>
                                    </Button>
                                    {isAdmin && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => setOverrideOpen(true)}
                                        >
                                            <ShieldAlert className="size-3.5" />
                                            <span>Batalkan Persetujuan</span>
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Riwayat Aktivitas History */}
            <Card className="py-5 gap-4">
                <CardHeader className="pb-0">
                    <CardTitle className="text-sm">
                        Riwayat Laporan ({report.logs?.length ?? 0})
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <ReportTimeline logs={report.logs ?? []} />
                </CardContent>
            </Card>

            {/* Super Admin Override Modal */}
            <Dialog open={overrideOpen} onOpenChange={setOverrideOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Batalkan Persetujuan</DialogTitle>
                        <DialogDescription>
                            Status laporan <strong className="font-mono">{report.report_code}</strong>{' '}
                            akan dibatalkan dari <strong>Terverifikasi</strong> ke{' '}
                            <strong>Perlu Perbaikan</strong> dan dicatat pada riwayat aktivitas.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleOverrideSubmit} className="space-y-4">
                        <FormField
                            label="Alasan pembatalan (minimal 8 karakter)"
                            required
                            error={overrideForm.errors.reason}
                        >
                            <Textarea
                                disabled={overrideForm.processing}
                                rows={3}
                                value={overrideForm.data.reason}
                                onChange={(e) => overrideForm.setData('reason', e.target.value)}
                                placeholder="Contoh: Nominal pada mutasi rekening penerima berbeda dengan nominal yang diinput..."
                                required
                            />
                        </FormField>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setOverrideOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={overrideForm.processing}
                            >
                                Batalkan Persetujuan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
