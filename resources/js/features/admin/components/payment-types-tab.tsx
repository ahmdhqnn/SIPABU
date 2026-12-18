import { RecordEditDialog } from './record-edit-dialog';
import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus, Settings2 } from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Checkbox } from '@/shared/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import type { Faculty, PaymentType } from '@/shared/types/domain';

interface PaymentTypesTabProps {
    paymentTypes: PaymentType[];
    faculties: Faculty[];
}

const SEMESTER_LABELS: Record<string, string> = {
    ganjil: 'Ganjil',
    genap: 'Genap',
    pendek: 'Pendek / Antara',
};

function SemesterRuleField({ value, onChange, error }: {
    value: string;
    onChange: (value: string) => void;
    error?: string;
}) {
    return (
        <FormField
            label="Semester terkait"
            error={error}
            description="Jika berbeda dari periode aktif, mahasiswa mendapat peringatan dan tetap dapat mengirim laporan."
        >
            <Select value={value || 'all'} onValueChange={(next) => onChange(next === 'all' ? '' : next)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                    <SelectItem value="all">Semua semester</SelectItem>
                    <SelectItem value="ganjil">Ganjil</SelectItem>
                    <SelectItem value="genap">Genap</SelectItem>
                    <SelectItem value="pendek">Pendek / Antara</SelectItem>
                </SelectContent>
            </Select>
        </FormField>
    );
}

export function PaymentTypesTab({ paymentTypes, faculties }: PaymentTypesTabProps) {
    const [createOpen, setCreateOpen] = useState(false);
    const [editingPt, setEditingPt] = useState<PaymentType | null>(null);

    const createForm = useForm({
        code: '',
        name: '',
        note_hint: '',
        semester_rule: '',
        allow_registration_number: false,
        requires_notes: false,
        faculty_ids: [] as number[],
    });

    const editForm = useForm({
        semester_rule: '',
        allow_registration_number: false,
        requires_notes: false,
        faculty_ids: [] as number[],
    });

    const openEditDialog = (pt: PaymentType) => {
        setEditingPt(pt);
        editForm.setData({
            semester_rule: pt.semester_rule ?? '',
            allow_registration_number: pt.allow_registration_number,
            requires_notes: pt.requires_notes,
            faculty_ids: [...(pt.faculty_ids ?? [])],
        });
    };

    const toggleFacultySelection = (
        currentIds: number[],
        fid: number,
        setter: (next: number[]) => void
    ) => {
        setter(
            currentIds.includes(fid)
                ? currentIds.filter((id) => id !== fid)
                : [...currentIds, fid]
        );
    };

    const handleCreateSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        createForm.post('/admin/payment-types', {
            preserveScroll: true,
            onSuccess: () => {
                setCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const handleEditSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingPt) return;
        editForm.patch(`/admin/payment-types/${editingPt.id}`, {
            preserveScroll: true,
            onSuccess: () => setEditingPt(null),
        });
    };

    return (
        <>
            <Card className="gap-0 overflow-hidden">
                <CardHeader className="flex flex-col gap-3 border-b sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="text-base">
                            {paymentTypes.length} Jenis Pembayaran
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Atur semester terkait, identitas PMB, keterangan wajib, dan cakupan fakultas untuk setiap jenis pembayaran.
                        </CardDescription>
                    </div>
                    <Button type="button" size="sm" onClick={() => setCreateOpen(true)}>
                        <Plus className="size-4" />
                        <span>Tambah Jenis Pembayaran</span>
                    </Button>
                </CardHeader>

                <CardContent className="p-0">
                    <Table pageSize={10}>
                        <TableHeader className="bg-muted/40">
                            <TableRow>
                                <TableHead className="w-12">No</TableHead>
                                <TableHead>Nama Jenis Pembayaran</TableHead>
                                <TableHead>Cakupan Fakultas</TableHead>
                                <TableHead>Aturan Khusus</TableHead>
                                <TableHead>Aktif</TableHead>
                                <TableHead className="text-right">Pengaturan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {paymentTypes.map((pt, index) => {
                                const rules = [
                                    pt.allow_registration_number ? 'Bisa PMB' : '',
                                    pt.requires_notes ? 'Wajib Keterangan' : '',
                                    pt.semester_rule ? `Semester ${SEMESTER_LABELS[pt.semester_rule] ?? pt.semester_rule}` : '',
                                ].filter(Boolean);

                                return (
                                    <TableRow key={pt.id}>
                                        <TableCell className="font-mono text-xs text-muted-foreground">
                                            {index + 1}
                                        </TableCell>
                                        <TableCell>
                                            <div className="font-medium">{pt.name}<div className="mt-2"><RecordEditDialog title="Ubah Jenis Pembayaran" url={`/admin/payment-types/${pt.id}`} values={{ name: pt.name, note_hint: pt.note_hint ?? '' }} fields={[{ key: 'name', label: 'Nama pembayaran', required: true }, { key: 'note_hint', label: 'Petunjuk pengisian', maxLength: 255 }]} /></div></div>
                                            {pt.note_hint && (
                                                <div className="text-xs text-muted-foreground">
                                                    {pt.note_hint}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell>
                                            {!pt.faculty_codes || pt.faculty_codes.length === 0 ? (
                                                <span className="text-xs text-muted-foreground">
                                                    Semua Fakultas
                                                </span>
                                            ) : (
                                                <div className="flex flex-wrap gap-1">
                                                    {pt.faculty_codes.map((code) => (
                                                        <Badge key={code} variant="secondary">
                                                            {code}
                                                        </Badge>
                                                    ))}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-xs text-muted-foreground">
                                            {rules.length > 0 ? rules.join(' • ') : 'Umum'}
                                        </TableCell>
                                        <TableCell>
                                            <Switch
                                                aria-label={`Aktifkan ${pt.name}`}
                                                checked={Boolean(pt.is_active)}
                                                onCheckedChange={() =>
                                                    router.patch(
                                                        `/admin/payment-types/${pt.id}`,
                                                        { is_active: !pt.is_active },
                                                        { preserveScroll: true }
                                                    )
                                                }
                                            />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs"
                                                onClick={() => openEditDialog(pt)}
                                            >
                                                <Settings2 className="size-3.5" />
                                                <span>Atur Ketentuan</span>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create Payment Type Dialog */}
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Jenis Pembayaran</DialogTitle>
                        <DialogDescription>
                            Tambahkan jenis pembayaran yang dapat dipilih pada formulir mahasiswa.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleCreateSubmit} className="space-y-4">
                        <FormField label="Kode Unik" required error={createForm.errors.code}>
                            <Input
                                value={createForm.data.code}
                                onChange={(e) => createForm.setData('code', e.target.value)}
                                placeholder="Contoh: SERTIFIKASI_KOMP"
                                className="font-mono uppercase"
                                required
                            />
                        </FormField>
                        <FormField label="Nama Jenis Pembayaran" required error={createForm.errors.name}>
                            <Input
                                value={createForm.data.name}
                                onChange={(e) => createForm.setData('name', e.target.value)}
                                placeholder="Masukkan nama pos pembayaran"
                                required
                            />
                        </FormField>
                        <FormField label="Petunjuk Keterangan (Opsional)">
                            <Input
                                value={createForm.data.note_hint}
                                onChange={(e) => createForm.setData('note_hint', e.target.value)}
                                placeholder="Contoh: Tulis gelombang ujian"
                            />
                        </FormField>
                        <SemesterRuleField
                            value={createForm.data.semester_rule}
                            onChange={(value) => createForm.setData('semester_rule', value)}
                            error={createForm.errors.semester_rule}
                        />
                        <div className="space-y-2.5 rounded-lg border p-3 text-xs">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <Checkbox
                                    checked={createForm.data.allow_registration_number}
                                    onCheckedChange={(v) =>
                                        createForm.setData('allow_registration_number', Boolean(v))
                                    }
                                />
                                <span>Mendukung Nomor Pendaftaran PMB (tanpa NIM)</span>
                            </label>
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <Checkbox
                                    checked={createForm.data.requires_notes}
                                    onCheckedChange={(v) =>
                                        createForm.setData('requires_notes', Boolean(v))
                                    }
                                />
                                <span>Wajib mengisi kolom Keterangan Rincian</span>
                            </label>
                        </div>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setCreateOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={createForm.processing}>
                                Simpan Jenis Pembayaran
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Edit Payment Type Rules Dialog */}
            <Dialog open={Boolean(editingPt)} onOpenChange={(v) => !v && setEditingPt(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Atur Ketentuan: {editingPt?.name}</DialogTitle>
                        <DialogDescription>
                            Atur semester, identitas PMB, keterangan, dan fakultas yang dapat memakai jenis pembayaran ini.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditSubmit} className="space-y-4">
                        <SemesterRuleField
                            value={editForm.data.semester_rule}
                            onChange={(value) => editForm.setData('semester_rule', value)}
                            error={editForm.errors.semester_rule}
                        />
                        <p className="text-xs text-muted-foreground">
                            Kosongkan pilihan fakultas agar berlaku untuk semua fakultas.
                        </p>
                        <div className="grid grid-cols-2 gap-2.5">
                            {faculties.map((fac) => {
                                const checked = editForm.data.faculty_ids.includes(fac.id);
                                return (
                                    <label
                                        key={fac.id}
                                        className="flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-xs hover:bg-muted/50"
                                    >
                                        <Checkbox
                                            checked={checked}
                                            onCheckedChange={() =>
                                                toggleFacultySelection(
                                                    editForm.data.faculty_ids,
                                                    fac.id,
                                                    (next) => editForm.setData('faculty_ids', next)
                                                )
                                            }
                                        />
                                        <div>
                                            <div className="font-semibold">{fac.code}</div>
                                            <div className="line-clamp-1 text-[10px] text-muted-foreground">
                                                {fac.name}
                                            </div>
                                        </div>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="space-y-2.5 rounded-lg border p-3 text-xs">
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <Checkbox
                                    checked={editForm.data.allow_registration_number}
                                    onCheckedChange={(v) =>
                                        editForm.setData('allow_registration_number', Boolean(v))
                                    }
                                />
                                <span>Mendukung Nomor Pendaftaran PMB (tanpa NIM)</span>
                            </label>
                            <label className="flex items-center gap-2.5 cursor-pointer">
                                <Checkbox
                                    checked={editForm.data.requires_notes}
                                    onCheckedChange={(v) =>
                                        editForm.setData('requires_notes', Boolean(v))
                                    }
                                />
                                <span>Wajib mengisi kolom Keterangan Rincian</span>
                            </label>
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingPt(null)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={editForm.processing}>
                                Simpan Aturan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}
