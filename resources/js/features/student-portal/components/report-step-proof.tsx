import {
    ArrowLeft,
    BookOpenCheck,
    CheckCircle2,
    FileText,
    Loader2,
    Send,
    ShieldCheck,
    UploadCloud,
} from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { Checkbox } from '@/shared/ui/checkbox';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { formatCurrency } from '@/shared/lib/format';
import type { CompressedSlipResult } from '@/shared/lib/image-compressor';
import type { PaymentChannel } from '@/shared/types/domain';
import type { ReportFormValues } from '@/features/student-portal/hooks/use-report-wizard';

interface ReportStepProofProps {
    data: ReportFormValues;
    todayStr: string;
    channels: PaymentChannel[];
    totalNominal: number;
    compressing: boolean;
    processing: boolean;
    fileMeta: CompressedSlipResult | null;
    turnstileState: 'idle' | 'loading' | 'verified';
    errors: Partial<Record<string, string>>;
    onChangeField: <K extends keyof ReportFormValues>(key: K, value: ReportFormValues[K]) => void;
    onFileSelect: (file: File | undefined) => void;
    onVerifyTurnstile: () => void;
    onOpenGuide: () => void;
    onBack: () => void;
    onSubmit: () => void;
}

export function ReportStepProof({
    data,
    todayStr,
    channels,
    totalNominal,
    compressing,
    processing,
    fileMeta,
    turnstileState,
    errors,
    onChangeField,
    onFileSelect,
    onVerifyTurnstile,
    onOpenGuide,
    onBack,
    onSubmit,
}: ReportStepProofProps) {
    return (
        <div className="space-y-5">
            <FormField
                label="Kanal Pembayaran Bank BJB"
                required
                error={errors.payment_channel_id}
            >
                <Select
                    value={data.payment_channel_id}
                    onValueChange={(val) => onChangeField('payment_channel_id', val)}
                >
                    <SelectTrigger>
                        <SelectValue placeholder="Pilih Kanal Bank BJB..." />
                    </SelectTrigger>
                    <SelectContent>
                        {channels.map((ch) => (
                            <SelectItem key={ch.id} value={String(ch.id)}>
                                {ch.channel_name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </FormField>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                    label="Tanggal Pembayaran di Slip"
                    htmlFor="payment_date"
                    required
                    error={errors.payment_date}
                >
                    <Input
                        id="payment_date"
                        type="date"
                        max={todayStr}
                        value={data.payment_date}
                        onChange={(e) => onChangeField('payment_date', e.target.value)}
                    />
                </FormField>

                <FormField
                    label="Nomor Referensi / Validasi BJB"
                    htmlFor="reference_number"
                    required
                    error={errors.reference_number}
                >
                    <Input
                        id="reference_number"
                        value={data.reference_number}
                        onChange={(e) => onChangeField('reference_number', e.target.value)}
                        placeholder="Contoh: BJB-DIGI-20261128-33190"
                        className="font-mono"
                    />
                </FormField>
            </div>

            {/* File Upload Zone with Client-Side Compression */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                        Unggah Foto / PDF Slip Bank BJB <span className="text-destructive">*</span>
                    </span>
                    <Button
                        type="button"
                        variant="link"
                        size="sm"
                        className="h-auto p-0 text-xs"
                        onClick={onOpenGuide}
                    >
                        <BookOpenCheck className="size-3.5" />
                        <span>Lihat Contoh Slip yang Benar</span>
                    </Button>
                </div>

                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-border bg-transparent p-6 text-center transition-colors hover:border-yellow-deep/60 hover:bg-yellow-muted/20">
                    <input
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        className="hidden"
                        onChange={(e) => onFileSelect(e.target.files?.[0])}
                    />

                    {compressing ? (
                        <div className="flex flex-col items-center gap-2 py-2 text-sm text-muted-foreground">
                            <Loader2 className="size-6 animate-spin text-primary" />
                            <span>Mengoptimalkan ukuran gambar (&le; 500 KB)...</span>
                        </div>
                    ) : fileMeta ? (
                        <div className="flex w-full items-center gap-4 text-left">
                            {fileMeta.previewUrl ? (
                                <img
                                    src={fileMeta.previewUrl}
                                    alt="Pratinjau Slip"
                                    className="h-16 w-20 shrink-0 rounded-lg border object-cover"
                                />
                            ) : (
                                <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border bg-background">
                                    <FileText className="size-6 text-primary" />
                                </div>
                            )}
                            <div className="min-w-0 flex-1 space-y-1">
                                <p className="truncate text-sm font-medium">{fileMeta.file.name}</p>
                                <div className="flex items-center gap-1.5 text-xs text-yellow-deep">
                                    <CheckCircle2 className="size-3.5" />
                                    <span>
                                        {fileMeta.isPdf
                                            ? `Berkas PDF siap kirim (${fileMeta.compressedKb} KB)`
                                            : `Terkompresi otomatis: ${fileMeta.originalKb} KB → ${fileMeta.compressedKb} KB`}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Klik di sini jika ingin mengganti berkas
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-1.5 py-2">
                            <div className="mx-auto flex size-10 items-center justify-center rounded-full bg-yellow-muted/70 text-yellow-ink">
                                <UploadCloud className="size-5" />
                            </div>
                            <div className="text-sm font-medium">
                                Klik untuk memilih foto slip atau dokumen PDF
                            </div>
                            <p className="text-xs text-muted-foreground">
                                JPG / PNG (otomatis dikompres &le; 500 KB) atau PDF maksimal 2 MB
                            </p>
                        </div>
                    )}
                </label>
                {errors.slip_file && (
                    <p className="text-xs font-medium text-destructive">{errors.slip_file}</p>
                )}
            </div>

            {/* Cloudflare Turnstile Widget */}
            <div className="flex items-center justify-between rounded-md border border-border bg-muted/25 px-4 py-3">
                <div className="flex items-center gap-3">
                    <Checkbox
                        id="turnstile-check"
                        checked={turnstileState === 'verified'}
                        onCheckedChange={() => onVerifyTurnstile()}
                    />
                    <label
                        htmlFor="turnstile-check"
                        className="cursor-pointer text-xs font-medium select-none"
                    >
                        {turnstileState === 'verified'
                            ? 'Terverifikasi aman oleh Cloudflare Turnstile'
                            : turnstileState === 'loading'
                              ? 'Memverifikasi keamanan sesi...'
                              : 'Saya bukan robot (Verifikasi Keamanan)'}
                    </label>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground">
                    <ShieldCheck className="size-4 text-yellow-deep" />
                    <span className="hidden sm:inline">Turnstile</span>
                </div>
            </div>

            <div className="flex flex-col-reverse justify-between gap-2 pt-2 sm:flex-row">
                <Button type="button" variant="outline" size="lg" onClick={onBack}>
                    <ArrowLeft className="size-4" />
                    <span>Kembali</span>
                </Button>
                <Button
                    type="button"
                    size="lg"
                    disabled={processing || compressing}
                    onClick={onSubmit}
                >
                    {processing ? (
                        <>
                            <Loader2 className="size-4 animate-spin" />
                            <span>Mengirim Laporan...</span>
                        </>
                    ) : (
                        <>
                            <Send className="size-4" />
                            <span>Kirim Laporan ({formatCurrency(totalNominal)})</span>
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}
