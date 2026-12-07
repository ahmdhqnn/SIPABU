import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Loader2, Send, UploadCloud } from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { processSlipFile } from '@/shared/lib/image-compressor';
import type { PublicReportDto } from '@/shared/types/domain';

interface RevisionFormCardProps {
    report: PublicReportDto;
    onCancel: () => void;
    onSuccess: () => void;
}

export function RevisionFormCard({ report, onCancel, onSuccess }: RevisionFormCardProps) {
    const [compressing, setCompressing] = useState(false);
    const [fileLabel, setFileLabel] = useState('');

    const form = useForm<{
        student_identifier: string;
        reference_number: string;
        payment_date: string;
        revision_note: string;
        slip_file: File | null;
    }>({
        student_identifier: report.student_identifier,
        reference_number: report.reference_number,
        payment_date: report.payment_date,
        revision_note: '',
        slip_file: null,
    });

    const handleFileChange = async (file: File | undefined) => {
        if (!file) return;
        setCompressing(true);
        try {
            const res = await processSlipFile(file);
            form.setData('slip_file', res.file);
            setFileLabel(`${res.file.name} (${res.compressedKb} KB)`);
        } finally {
            setCompressing(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post(`/revisi/${encodeURIComponent(report.report_code)}`, {
            forceFormData: true,
            onSuccess: () => onSuccess(),
        });
    };

    return (
        <Card className="border-yellow-deep/40">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="text-base">
                            Formulir Revisi Mandiri (Ke-{report.revision_count + 1} dari{' '}
                            {report.max_revisions})
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Perbaiki data referensi atau unggah ulang foto slip yang lebih jelas pada
                            Kode Lapor yang sama.
                        </CardDescription>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
                        Batal
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                        <FormField
                            label="Nomor Referensi Bank BJB"
                            required
                            error={form.errors.reference_number}
                        >
                            <Input
                                value={form.data.reference_number}
                                onChange={(e) => form.setData('reference_number', e.target.value)}
                                className="font-mono"
                                required
                            />
                        </FormField>

                        <FormField
                            label="Tanggal Pembayaran"
                            required
                            error={form.errors.payment_date}
                        >
                            <Input
                                type="date"
                                value={form.data.payment_date}
                                onChange={(e) => form.setData('payment_date', e.target.value)}
                                required
                            />
                        </FormField>
                    </div>

                    <FormField
                        label="Unggah Ulang Foto / PDF Slip Baru"
                        description="Kosongkan hanya jika gambar sebelumnya sudah benar dan Anda hanya memperbaiki nomor referensi."
                        error={form.errors.slip_file}
                    >
                        <label className="flex cursor-pointer items-center gap-3 rounded-md border border-dashed border-border bg-transparent px-4 py-3 text-xs transition-colors hover:border-yellow-deep/60 hover:bg-yellow-muted/20">
                            <input
                                type="file"
                                accept="image/jpeg,image/png,application/pdf"
                                className="hidden"
                                onChange={(e) => handleFileChange(e.target.files?.[0])}
                            />
                            {compressing ? (
                                <>
                                    <Loader2 className="size-4 animate-spin text-primary" />
                                    <span>Mengompresi berkas...</span>
                                </>
                            ) : (
                                <>
                                    <UploadCloud className="size-4 text-yellow-deep" />
                                    <span className="font-medium">
                                        {fileLabel || 'Pilih foto slip baru yang lebih jelas'}
                                    </span>
                                </>
                            )}
                        </label>
                    </FormField>

                    <FormField
                        label="Catatan Perbaikan untuk Verifikator"
                        error={form.errors.revision_note}
                    >
                        <Input
                            value={form.data.revision_note}
                            onChange={(e) => form.setData('revision_note', e.target.value)}
                            placeholder="Contoh: Sudah difoto ulang tegak lurus tanpa silau lampu"
                        />
                    </FormField>

                    <div className="flex justify-end gap-2 pt-1">
                        <Button type="button" variant="outline" onClick={onCancel}>
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing || compressing}>
                            {form.processing ? (
                                <>
                                    <Loader2 className="size-4 animate-spin" />
                                    <span>Mengirim...</span>
                                </>
                            ) : (
                                <>
                                    <Send className="size-4" />
                                    <span>Kirim ke Antrean Prioritas</span>
                                </>
                            )}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
