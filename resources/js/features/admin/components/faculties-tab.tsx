import { RecordEditDialog } from './record-edit-dialog';
import { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import { Plus } from 'lucide-react';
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
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { Switch } from '@/shared/ui/switch';
import type { DegreeLevel, Faculty } from '@/shared/types/domain';

interface FacultiesTabProps {
    faculties: Faculty[];
}

export function FacultiesTab({ faculties }: FacultiesTabProps) {
    const [facultyDialogOpen, setFacultyDialogOpen] = useState(false);
    const [prodiDialogOpen, setProdiDialogOpen] = useState(false);

    const facultyForm = useForm({ code: '', name: '' });
    const prodiForm = useForm<{
        faculty_id: string;
        code: string;
        name: string;
        degree: DegreeLevel;
    }>({
        faculty_id: String(faculties[0]?.id ?? ''),
        code: '',
        name: '',
        degree: 'S1',
    });

    const submitFaculty = (e: React.FormEvent) => {
        e.preventDefault();
        facultyForm.post('/admin/faculties', {
            preserveScroll: true,
            onSuccess: () => {
                setFacultyDialogOpen(false);
                facultyForm.reset();
            },
        });
    };

    const submitProdi = (e: React.FormEvent) => {
        e.preventDefault();
        prodiForm.transform((d) => ({ ...d, faculty_id: Number(d.faculty_id) }));
        prodiForm.post('/admin/study-programs', {
            preserveScroll: true,
            onSuccess: () => {
                setProdiDialogOpen(false);
                prodiForm.reset('code', 'name');
            },
        });
    };

    return (
        <>
            <Card>
                <CardHeader className="flex flex-col gap-3 border-b sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <CardTitle className="text-base">
                            {faculties.length} Fakultas &amp; Program Studi Resmi UNSAP
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Kelola nama fakultas, program studi, dan ketersediaannya pada formulir pelaporan.
                        </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setFacultyDialogOpen(true)}
                        >
                            <Plus className="size-4" />
                            <span>Fakultas</span>
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={() => setProdiDialogOpen(true)}
                        >
                            <Plus className="size-4" />
                            <span>Program Studi</span>
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="grid grid-cols-1 items-start gap-4 pt-6 md:grid-cols-2">
                    {faculties.map((fac) => (
                        <div
                            key={fac.id}
                            className="flex flex-col justify-between gap-4 rounded-md border border-border p-4"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <Badge variant="default">{fac.code}</Badge>
                                        <span className="text-xs text-muted-foreground">
                                            {fac.study_programs?.length ?? 0} Program Studi
                                        </span>
                                    </div>
                                    <h4 className="mt-1.5 text-sm font-semibold">{fac.name}</h4>
                                    <div className="mt-3"><RecordEditDialog title="Ubah Fakultas" url={`/admin/faculties/${fac.id}`} values={{ code: fac.code, name: fac.name }} fields={[{ key: 'code', label: 'Kode fakultas', required: true, maxLength: 20 }, { key: 'name', label: 'Nama fakultas', required: true }]} /></div>
                                </div>
                                <Switch
                                    aria-label={`Aktifkan ${fac.name}`}
                                    checked={Boolean(fac.is_active)}
                                    onCheckedChange={() =>
                                        router.post(
                                            `/admin/faculties/${fac.id}/toggle`,
                                            {},
                                            { preserveScroll: true }
                                        )
                                    }
                                />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {fac.study_programs?.map((sp) => (
                                    <div key={sp.id} className="flex w-full flex-wrap items-center justify-between gap-3 rounded-md border p-3">
                                        <div className="min-w-0 flex-1"><p className="text-sm font-medium">{sp.name}</p><p className="text-xs text-muted-foreground">{sp.degree} · {sp.is_active ? 'Aktif' : 'Nonaktif'}</p></div>
                                        <Switch aria-label={`Aktifkan ${sp.name}`} checked={Boolean(sp.is_active)} onCheckedChange={() => router.post(`/admin/study-programs/${sp.id}/toggle`, {}, { preserveScroll: true })} />
                                        <RecordEditDialog title="Ubah Program Studi" url={`/admin/study-programs/${sp.id}`} values={{ code: sp.code ?? '', name: sp.name, degree: sp.degree }} fields={[
                                            { key: 'code', label: 'Kode program studi', required: true, maxLength: 20 },
                                            { key: 'name', label: 'Nama program studi', required: true },
                                            { key: 'degree', label: 'Jenjang', required: true, options: ['D3', 'S1', 'S2', 'Profesi'].map(value => ({ value, label: value })) },
                                        ]} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Add Faculty Dialog */}
            <Dialog open={facultyDialogOpen} onOpenChange={setFacultyDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Fakultas Baru</DialogTitle>
                        <DialogDescription>
                            Tambahkan unit fakultas baru di lingkungan Universitas Sebelas April.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitFaculty} className="space-y-4">
<fieldset disabled={facultyForm.processing} className="min-w-0 space-y-4">
                        <FormField label="Kode Singkatan" required error={facultyForm.errors.code}>
                            <Input
                                value={facultyForm.data.code}
                                onChange={(e) => facultyForm.setData('code', e.target.value)}
                                placeholder="Contoh: FH"
                                className="uppercase"
                                required
                            />
                        </FormField>
                        <FormField label="Nama Lengkap Fakultas" required error={facultyForm.errors.name}>
                            <Input
                                value={facultyForm.data.name}
                                onChange={(e) => facultyForm.setData('name', e.target.value)}
                                placeholder="Contoh: Fakultas Hukum"
                                required
                            />
                        </FormField>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setFacultyDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={facultyForm.processing}>
                                Simpan Fakultas
                            </Button>
                        </DialogFooter>

</fieldset>
</form>
                </DialogContent>
            </Dialog>

            {/* Add Study Program Dialog */}
            <Dialog open={prodiDialogOpen} onOpenChange={setProdiDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Program Studi</DialogTitle>
                        <DialogDescription>
                            Daftarkan program studi baru pada fakultas terkait.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitProdi} className="space-y-4">
<fieldset disabled={prodiForm.processing} className="min-w-0 space-y-4">
                        <FormField label="Fakultas Induk" required error={prodiForm.errors.faculty_id}>
                            <Select
 disabled={prodiForm.processing}
                                value={prodiForm.data.faculty_id}
                                onValueChange={(v) => prodiForm.setData('faculty_id', v)}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {faculties.map((f) => (
                                        <SelectItem key={f.id} value={String(f.id)}>
                                            {f.code} — {f.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </FormField>
                        <div className="grid grid-cols-2 gap-3">
                            <FormField label="Kode Prodi" required error={prodiForm.errors.code}>
                                <Input
                                    value={prodiForm.data.code}
                                    onChange={(e) => prodiForm.setData('code', e.target.value)}
                                    placeholder="Contoh: HK"
                                    className="uppercase"
                                    required
                                />
                            </FormField>
                            <FormField label="Jenjang" required error={prodiForm.errors.degree}>
                                <Select
 disabled={prodiForm.processing}
                                    value={prodiForm.data.degree}
                                    onValueChange={(v) =>
                                        prodiForm.setData('degree', v as DegreeLevel)
                                    }
                                >
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="D3">D3</SelectItem>
                                        <SelectItem value="S1">S1</SelectItem>
                                        <SelectItem value="Profesi">Profesi</SelectItem>
                                        <SelectItem value="S2">S2</SelectItem>
                                    </SelectContent>
                                </Select>
                            </FormField>
                        </div>
                        <FormField label="Nama Program Studi" required error={prodiForm.errors.name}>
                            <Input
                                value={prodiForm.data.name}
                                onChange={(e) => prodiForm.setData('name', e.target.value)}
                                placeholder="Masukkan nama program studi"
                                required
                            />
                        </FormField>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setProdiDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={prodiForm.processing}>
                                Simpan Program Studi
                            </Button>
                        </DialogFooter>

</fieldset>
</form>
                </DialogContent>
            </Dialog>
        </>
    );
}
