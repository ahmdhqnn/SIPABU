import { DatePicker } from '@/shared/ui/date-picker';
import {
    ArrowLeft,
    BookOpenCheck,
    CheckCircle2,
    FileText,
    Loader2,
    Send,
    UploadCloud,
} from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { TurnstileChallenge } from '@/shared/components/turnstile-challenge';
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
    challengeResetKey: number;
    errors: Partial<Record<string, string>>;
    onChangeField: <K extends keyof ReportFormValues>(key: K, value: ReportFormValues[K]) => void;
    onFileSelect: (file: File | undefined) => void;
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
    challengeResetKey,
    errors,
    onChangeField,
    onFileSelect,
    onOpenGuide,
    onBack,
    onSubmit,
}: ReportStepProofProps) {
    const selectedChannel = channels.find(channel => String(channel.id) === data.payment_channel_id);
    return (
        <fieldset disabled={processing} className="min-w-0 space-y-5">
            <p className="text-xs leading-relaxed text-muted-foreground">Pilih metode dan bank tujuan sesuai bukti. Transfer dapat berasal dari bank mana pun ke rekening UNSAP di BJB atau BNI; setoran teller dilakukan melalui BJB atau BNI. Cocokkan rekening penerima dengan informasi resmi kampus.</p>
            <FormField
                label="Metode Pembayaran dan Bank Tujuan"
                htmlFor="payment-channel-id"
                required
                error={errors.payment_channel_id}
            >
                <Select
                    disabled={processing || channels.length === 0}
                    value={data.payment_channel_id}
                    onValueChange={(val) => onChangeField('payment_channel_id', val)}
                >
                    <SelectTrigger id="payment-channel-id">
                        <SelectValue placeholder="Pilih Metode & Bank Tujuan..." />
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

            {selectedChannel?.account_number && <div className="rounded-md border bg-muted/30 p-4 text-sm">
                <p className="font-medium">Rekening penerima · {selectedChannel.bank_name}</p>
                <p className="mt-1 font-mono">{selectedChannel.account_number}</p>
                <p className="mt-1 text-muted-foreground">Atas nama {selectedChannel.account_holder}</p>
            </div>}

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                    label="Tanggal Pembayaran"
                    htmlFor="payment_date"
                    required
                    error={errors.payment_date}
                >
                    <DatePicker
                        id="payment_date"

                        max={todayStr}
                        value={data.payment_date}
                        onChange={(value) => onChangeField('payment_date', value)}
                    />
                </FormField>

                <FormField
                    label="Nomor Referensi / Validasi di Bukti Transaksi"
                    htmlFor="reference_number"
                    required
                    error={errors.reference_number}
                    description="Salin nomor referensi atau validasi yang tercantum pada bukti transaksi. Kode Lapor diberikan setelah laporan terkirim."
                >
                    <Input
                        id="reference_number"
                        value={data.reference_number}
                        onChange={(e) => onChangeField('reference_number', e.target.value)}
                        placeholder="Contoh: REF-20261128-33190"
                        className="font-mono"
                    />
                </FormField>
            </div>

            {/* File Upload Zone with Client-Side Compression */}
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">
                        Unggah Foto / PDF Bukti Pembayaran <span className="text-destructive">*</span>
                    </span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="portal-nav-effect h-auto px-2 py-1 text-xs"
                        onClick={onOpenGuide}
                    >
                        <BookOpenCheck className="size-3.5" />
                        <span>Lihat Contoh Bukti</span>
                    </Button>
                </div>

                <label className="group flex cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-border bg-transparent p-6 text-center transition-colors hover:border-yellow-deep/60 hover:bg-yellow-muted/20">
                    <Input
                        type="file"
                        accept="image/jpeg,image/png,application/pdf"
                        className="sr-only" disabled={compressing}
                        onChange={(e) => onFileSelect(e.target.files?.[0])}
                    />

                    {compressing ? (
                        <div className="flex flex-col items-center gap-2 py-2 text-sm text-muted-foreground">
                            <Loader2 className="size-6 animate-spin text-primary" />
                            <span>Menyiapkan bukti pembayaran...</span>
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
                                            : `Ukuran berkas: ${fileMeta.compressedKb} KB`}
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
                                Unggah gambar JPG atau PNG, atau dokumen PDF maksimal 2 MB
                            </p>
                        </div>
                    )}
                </label>
                {errors.slip_file && (
                    <p className="text-xs font-medium text-destructive">{errors.slip_file}</p>
                )}
            </div>

            <FormField label="Nominal pada bukti pembayaran (Rp)" htmlFor="slip-total" required error={errors.slip_total_amount}
                description={`Jumlah rincian: ${formatCurrency(totalNominal)}. Isi nominal yang tercantum pada bukti pembayaran.`}>
                <Input id="slip-total" inputMode="numeric" value={data.slip_total_amount}
                    onChange={(e) => onChangeField('slip_total_amount', e.target.value.replace(/[^0-9]/g, ''))} />
            </FormField>
            <p className="text-xs text-muted-foreground">Data identitas, kontak, dan slip digunakan Bagian Keuangan untuk memeriksa pembayaran. Pastikan seluruh data sesuai bukti sebelum mengirim.</p>
            <TurnstileChallenge resetKey={challengeResetKey} onToken={(token) => onChangeField('turnstile_token', token)} />
            {errors.turnstile_token && <p role="alert" className="text-xs text-destructive">{errors.turnstile_token}</p>}

            <div className="flex flex-col-reverse justify-between gap-2 pt-2 sm:flex-row">
                <Button type="button" variant="outline" size="lg" onClick={onBack}>
                    <ArrowLeft className="size-4" />
                    <span>Kembali</span>
                </Button>
                <Button
                    type="button"
                    size="lg"
                    className="h-auto min-h-11 whitespace-normal"
                    disabled={processing || compressing || !data.turnstile_token}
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
        </fieldset>
    );
}
