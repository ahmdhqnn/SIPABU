import { ArrowRight } from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import type { Faculty, IdentifierType, StudyProgram } from '@/shared/types/domain';
import type { ReportFormValues } from '@/features/student-portal/hooks/use-report-wizard';

interface ReportStepIdentityProps {
    data: ReportFormValues;
    errors: Partial<Record<string, string>>;
    faculties: Faculty[];
    filteredProdis: StudyProgram[];
    allowedPaymentCount: number;
    onChangeFaculty: (facultyId: string) => void;
    onChangeField: <K extends keyof ReportFormValues>(key: K, value: ReportFormValues[K]) => void;
    onNext?: () => void;
}

export function ReportStepIdentity({
    data,
    errors,
    faculties,
    filteredProdis,
    allowedPaymentCount,
    onChangeFaculty,
    onChangeField,
    onNext,
}: ReportStepIdentityProps) {
    const isPmb = data.identifier_type === 'PMB';

    return (
        <div className="space-y-5">
            {/* PMB Toggle Switch Banner */}
            <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-yellow-muted/35 p-4">
                <div className="space-y-0.5">
                    <div className="text-sm font-medium">Saya Calon Mahasiswa Baru (PMB)</div>
                    <p className="text-xs text-muted-foreground">
                        Aktifkan jika belum memiliki NIM dan membayar menggunakan Nomor Pendaftaran PMB.
                    </p>
                </div>
                <Switch
                    aria-label="Saya calon mahasiswa baru (PMB)"
                    checked={isPmb}
                    onCheckedChange={(checked) =>
                        onChangeField('identifier_type', (checked ? 'PMB' : 'NIM') as IdentifierType)
                    }
                />
            </div>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                    label="Fakultas"
                    htmlFor="faculty-id"
                    required
                    error={errors.faculty_id}
                    description={data.faculty_id ? `${allowedPaymentCount} jenis pembayaran tersedia untuk fakultas ini.` : 'Pilih fakultas untuk menampilkan program studi.'}
                >
                    <Select value={data.faculty_id} onValueChange={onChangeFaculty}>
                        <SelectTrigger id="faculty-id">
                            <SelectValue placeholder="Pilih Fakultas..." />
                        </SelectTrigger>
                        <SelectContent>
                            {faculties.map((fac) => (
                                <SelectItem key={fac.id} value={String(fac.id)}>
                                    {fac.code} — {fac.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>

                <FormField label="Program Studi"
                    htmlFor="study-program-id" required error={errors.study_program_id}>
                    <Select
                        disabled={!data.faculty_id || filteredProdis.length === 0}
                        value={data.study_program_id}
                        onValueChange={(val) => onChangeField('study_program_id', val)}
                    >
                        <SelectTrigger id="study-program-id">
                            <SelectValue placeholder="Pilih Program Studi..." />
                        </SelectTrigger>
                        <SelectContent>
                            {filteredProdis.map((prodi) => (
                                <SelectItem key={prodi.id} value={String(prodi.id)}>
                                    {prodi.name} ({prodi.degree})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </FormField>
            </div>

            <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
                <FormField
                    label={isPmb ? 'Nomor Pendaftaran PMB' : 'Nomor Induk Mahasiswa (NIM)'}
                    htmlFor="student_identifier"
                    required
                    error={errors.student_identifier}
                >
                    <Input
                        id="student_identifier"
                        value={data.student_identifier}
                        onChange={(e) => onChangeField('student_identifier', e.target.value)}
                        placeholder={isPmb ? 'Contoh: PMB-2026-0412' : 'Contoh: 240660121045'}
                        className="font-mono"
                    />
                </FormField>

                <FormField
                    label="Nomor WhatsApp / Email Aktif"
                    htmlFor="student_contact"
                    required
                    error={errors.student_contact}
                >
                    <Input
                        id="student_contact"
                        value={data.student_contact}
                        onChange={(e) => onChangeField('student_contact', e.target.value)}
                        placeholder="0812-3456-7890 atau email@unsap.ac.id"
                    />
                </FormField>
            </div>

            <FormField
                label="Nama Lengkap Mahasiswa"
                htmlFor="student_name"
                required
                description="Tulis nama lengkap sesuai KTM / Ijazah / Kartu Pendaftaran PMB."
                error={errors.student_name}
            >
                <Input
                    id="student_name"
                    value={data.student_name}
                    onChange={(e) => onChangeField('student_name', e.target.value)}
                    placeholder="Masukkan nama lengkap Anda"
                />
            </FormField>

            {onNext && (
            <div className="flex justify-end pt-2">
                <Button type="button" size="lg" className="h-auto min-h-11 w-full whitespace-normal sm:w-auto" onClick={onNext}>
                    <span>Lanjut ke Rincian Pembayaran</span>
                    <ArrowRight className="size-4" />
                </Button>
            </div>
            )}
        </div>
    );
}
