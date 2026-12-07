import { DatePicker } from '@/shared/ui/date-picker';
import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { ReportStepIdentity } from './report-step-identity';
import { ReportStepItems } from './report-step-items';
import type { ReportFormValues } from '../hooks/use-report-wizard';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { processSlipFile } from '@/shared/lib/image-compressor';
import { parseNominalInput } from '@/shared/lib/format';
import type { Faculty, PaymentChannel, PaymentType, PublicReportDto, StudyProgram } from '@/shared/types/domain';

interface RevisionFormCardProps {
    report: PublicReportDto;
    faculties: Faculty[];
    studyPrograms: StudyProgram[];
    paymentTypes: PaymentType[];
    channels: PaymentChannel[];
    onCancel: () => void;
    onSuccess: () => void;
}

export function RevisionFormCard({ report, faculties, studyPrograms, paymentTypes, channels, onCancel, onSuccess }: RevisionFormCardProps) {
    const [compressing, setCompressing] = useState(false);
    const [fileLabel, setFileLabel] = useState('');
    const [fileError, setFileError] = useState('');
    const form = useForm<ReportFormValues & { corrected_identifier: string; revision_note: string }>({
        submission_key: '', turnstile_token: '',
        identifier_type: report.identifier_type,
        faculty_id: String(report.faculty_id), study_program_id: String(report.study_program_id),
        payment_channel_id: channels.some((channel) => channel.id === report.payment_channel_id) ? String(report.payment_channel_id) : '',
        student_identifier: report.student_identifier, corrected_identifier: report.student_identifier,
        student_name: report.student_name, student_contact: report.student_contact,
        reference_number: report.reference_number, payment_date: report.payment_date,
        slip_total_amount: String(report.total_amount),
        revision_note: '', slip_file: null,
        items: report.items.map((item) => ({ payment_type_id: String(item.payment_type_id), amount: String(item.amount), notes: item.notes ?? '' })),
    });
    const allowedTypes = paymentTypes.filter((type) =>
        (type.faculty_ids.length === 0 || type.faculty_ids.includes(Number(form.data.faculty_id))) &&
        (form.data.identifier_type !== 'PMB' || type.allow_registration_number));
    const total = form.data.items.reduce((sum, item) => sum + parseNominalInput(item.amount), 0);
    const handleFileChange = async (file: File | undefined) => {
        if (!file) return;
        setCompressing(true);
        setFileError('');
        form.setData('slip_file', null);
        setFileLabel('');
        try {
            const result = await processSlipFile(file);
            form.setData('slip_file', result.file);
            setFileLabel(`${result.file.name} (${result.compressedKb} KB)`);
        } catch (error) {
            setFileError(error instanceof Error ? error.message : 'Berkas tidak dapat dibaca.');
        } finally { setCompressing(false); }
    };

    return <Card className="border-yellow-deep/40">
        <CardHeader><CardTitle className="text-base">Perbaiki laporan (revisi {report.revision_count + 1} dari {report.max_revisions})</CardTitle></CardHeader>
        <CardContent>
            <form className="space-y-6" onSubmit={(event) => {
                event.preventDefault();
                form.transform((data) => ({ ...data,
                    slip_total_amount: parseNominalInput(data.slip_total_amount),
                    items: data.items.map((item) => ({ ...item, payment_type_id: Number(item.payment_type_id), amount: parseNominalInput(item.amount) })),
                }));
                form.post(`/revisi/${encodeURIComponent(report.report_code)}`, { forceFormData: true, onSuccess });
            }}>
                <fieldset disabled={form.processing} className="min-w-0 space-y-4">
                <p className="text-xs text-muted-foreground">Transfer boleh dari bank mana pun ke rekening UNSAP di BJB atau BNI. Teller hanya BJB atau BNI. Berlaku untuk semua jenis pembayaran. Gunakan nomor rekening dan nama penerima dari informasi resmi kampus. Verifikasi dilakukan manual oleh petugas. Kode lapor dan periode tetap sama. Perbaiki data sesuai alasan penolakan. Berkas sebelumnya disimpan untuk riwayat pemeriksaan.</p>
                {Object.values(form.errors).length > 0 && <p role="alert" className="text-xs text-destructive">{Object.values(form.errors)[0]}</p>}
                <ReportStepIdentity data={{ ...form.data, student_identifier: form.data.corrected_identifier }}
                    errors={{ ...form.errors, student_identifier: form.errors.corrected_identifier }} faculties={faculties}
                    filteredProdis={studyPrograms.filter((program) => program.faculty_id === Number(form.data.faculty_id))}
                    allowedPaymentCount={allowedTypes.length}
                    onChangeFaculty={(id) => form.setData((data) => ({ ...data, faculty_id: id, study_program_id: '' }))}
                    onChangeField={(key, value) => {
                        if (key === 'student_identifier') form.setData('corrected_identifier', String(value));
                        else form.setData((data) => ({ ...data, [key]: value }));
                    }} />
                <ReportStepItems items={form.data.items} allowedPaymentTypes={allowedTypes} totalNominal={total} warnings={[]} errors={form.errors}
                    onAddItem={() => { if (form.data.items.length < 24) form.setData('items', [...form.data.items, { payment_type_id: '', amount: '', notes: '' }]); }}
                    onRemoveItem={(index) => { if (form.data.items.length > 1) form.setData('items', form.data.items.filter((_, i) => i !== index)); }}
                    onUpdateItem={(index, patch) => form.setData('items', form.data.items.map((item, i) => i === index ? { ...item, ...patch } : item))} />
                <FormField label="Kanal pembayaran" htmlFor="revision-channel" required error={form.errors.payment_channel_id}>
                    <Select disabled={form.processing} value={form.data.payment_channel_id} onValueChange={(id) => form.setData('payment_channel_id', id)}>
                        <SelectTrigger id="revision-channel"><SelectValue placeholder="Pilih kanal" /></SelectTrigger>
                        <SelectContent>{channels.map((channel) => <SelectItem key={channel.id} value={String(channel.id)}>{channel.channel_name}</SelectItem>)}</SelectContent>
                    </Select>
                </FormField>
                <div className="grid gap-4 sm:grid-cols-2">
                    <FormField label="Nomor referensi bank" required error={form.errors.reference_number} htmlFor="revision-reference">
                        <Input id="revision-reference" value={form.data.reference_number} onChange={(e) => form.setData('reference_number', e.target.value)} required />
                    </FormField>
                    <FormField label="Tanggal pembayaran" required error={form.errors.payment_date} htmlFor="revision-date">
                        <DatePicker id="revision-date"  value={form.data.payment_date} onChange={(value) => form.setData('payment_date', value)} required />
                    </FormField>
                </div>
                <FormField label="Nominal pada slip (Rp)" required error={form.errors.slip_total_amount} htmlFor="revision-total">
                    <Input id="revision-total" inputMode="numeric" value={form.data.slip_total_amount} onChange={(e) => form.setData('slip_total_amount', e.target.value.replace(/[^0-9]/g, ''))} required />
                </FormField>
                <FormField label="Ganti foto / PDF slip" htmlFor="revision-file" error={fileError || form.errors.slip_file}
                    description="JPG, PNG, atau PDF maksimal 2 MB. Kosongkan jika bukti sebelumnya sudah jelas dan benar.">
                    <Input id="revision-file" type="file" accept="image/jpeg,image/png,application/pdf" disabled={compressing} onChange={(e) => void handleFileChange(e.target.files?.[0])} />
                    {fileLabel && <p className="text-xs text-muted-foreground">{fileLabel}</p>}
                </FormField>
                <FormField label="Catatan perbaikan" htmlFor="revision-note" error={form.errors.revision_note}>
                    <Input id="revision-note" value={form.data.revision_note} onChange={(e) => form.setData('revision_note', e.target.value)} maxLength={255} />
                </FormField>
                <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={onCancel}>Batal</Button>
                    <Button type="submit" disabled={form.processing || compressing || Boolean(fileError)}>{form.processing ? 'Mengirim...' : 'Kirim perbaikan'}</Button>
                </div>
            </fieldset>
</form>
        </CardContent>
    </Card>;
}
