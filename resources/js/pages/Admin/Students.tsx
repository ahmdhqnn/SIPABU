import { DataImportDialog } from '@/features/admin/components/data-import-dialog';
import { useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { PageHeader } from '@/shared/components/page-header';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Badge } from '@/shared/ui/badge';
import { Card, CardContent } from '@/shared/ui/card';
import { Switch } from '@/shared/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';
import type { StudyProgram } from '@/shared/types/domain';

interface Student {
    id: number; identifier: string; name: string; contact: string | null;
    study_program_id: number; is_active: boolean;
    study_program: StudyProgram;
}
interface Props {
    students: { data: Student[]; total: number; from: number | null; to: number | null; prev_page_url: string | null; next_page_url: string | null };
    studyPrograms: (StudyProgram & { faculty?: { is_active: boolean } })[];
    search: string;
}
export default function Students({ students, studyPrograms, search }: Props) {
    const [query, setQuery] = useState(search);
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState<Student | null>(null);
    const form = useForm({ identifier: '', name: '', contact: '', study_program_id: '', is_active: true });
    const edit = (student: Student | null) => {
        setSelected(student);
        form.clearErrors();
        form.setData({ identifier: student?.identifier ?? '', name: student?.name ?? '', contact: student?.contact ?? '', study_program_id: student ? String(student.study_program_id) : '', is_active: student?.is_active ?? true });
        setOpen(true);
    };
    return <><Head title="Data Mahasiswa" /><StaffLayout activeNav="students">
        <PageHeader title="Data Mahasiswa" description="Kelola identitas, program studi, dan status mahasiswa. Perubahan direktori tidak mengubah identitas pada laporan pembayaran terdahulu." actions={<><DataImportDialog initialType="students" studentsOnly /><Button onClick={() => edit(null)} disabled={!studyPrograms.length}><Plus />Tambah Mahasiswa</Button></>} />
        <Card><CardContent className="space-y-5">
            <form className="flex max-w-lg gap-2" onSubmit={e => { e.preventDefault(); router.get('/admin/students', { search: query }, { preserveState: true }); }}>
                <Input aria-label="Cari nama atau NIM mahasiswa" placeholder="Cari nama atau NIM mahasiswa" value={query} maxLength={100} onChange={e => setQuery(e.target.value)} />
                <Button type="submit" variant="outline"><Search />Cari</Button>
            </form>
            <Table><TableHeader><TableRow><TableHead>NIM</TableHead><TableHead>Mahasiswa</TableHead><TableHead>Program Studi</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Tindakan</TableHead></TableRow></TableHeader>
                <TableBody>{students.data.map(student => <TableRow key={student.id}>
                    <TableCell className="font-mono">{student.identifier}</TableCell><TableCell><p className="font-medium">{student.name}</p><p className="mt-1 text-xs text-muted-foreground">{student.contact || 'Kontak belum diisi'}</p></TableCell>
                    <TableCell>{student.study_program.name}</TableCell><TableCell><Badge variant={student.is_active ? 'secondary' : 'outline'}>{student.is_active ? 'Aktif' : 'Nonaktif'}</Badge></TableCell>
                    <TableCell className="text-right"><Button variant="outline" size="sm" onClick={() => edit(student)}>Ubah</Button></TableCell>
                </TableRow>)}{students.data.length === 0 && <TableRow><TableCell colSpan={5} className="py-12 text-center text-muted-foreground">{search ? 'Tidak ada mahasiswa yang sesuai dengan pencarian.' : 'Belum ada data mahasiswa. Tambahkan mahasiswa untuk memulai.'}</TableCell></TableRow>}</TableBody>
            </Table>
            <nav aria-label="Halaman data mahasiswa" className="flex flex-wrap items-center justify-between gap-3 border-t pt-4">
                <p className="text-sm text-muted-foreground">{students.from ?? 0}–{students.to ?? 0} dari {students.total} mahasiswa</p>
                <div className="flex gap-2">{students.prev_page_url ? <Button variant="outline" size="sm" asChild><Link href={students.prev_page_url}>Sebelumnya</Link></Button> : <Button variant="outline" size="sm" disabled>Sebelumnya</Button>}{students.next_page_url ? <Button variant="outline" size="sm" asChild><Link href={students.next_page_url}>Berikutnya</Link></Button> : <Button variant="outline" size="sm" disabled>Berikutnya</Button>}</div>
            </nav>
        </CardContent></Card>
        <Dialog open={open} onOpenChange={next => { if (!form.processing) setOpen(next); }}><DialogContent>
            <DialogHeader><DialogTitle>{selected ? 'Ubah Data Mahasiswa' : 'Tambah Mahasiswa'}</DialogTitle><DialogDescription>Gunakan identitas sesuai data akademik universitas.</DialogDescription></DialogHeader>
            <form className="space-y-5" onSubmit={e => { e.preventDefault(); const options = { preserveScroll: true, onSuccess: () => setOpen(false) }; if (selected) form.patch(`/admin/students/${selected.id}`, options); else form.post('/admin/students', options); }}>
                <fieldset disabled={form.processing} className="space-y-4">
                    <FormField label="NIM" required error={form.errors.identifier}><Input value={form.data.identifier} onChange={e => form.setData('identifier', e.target.value)} required maxLength={40} /></FormField>
                    <FormField label="Nama lengkap" required error={form.errors.name}><Input value={form.data.name} onChange={e => form.setData('name', e.target.value)} required maxLength={150} /></FormField>
                    <FormField label="Nomor kontak" error={form.errors.contact}><Input type="tel" value={form.data.contact} onChange={e => form.setData('contact', e.target.value)} maxLength={30} /></FormField>
                    <FormField label="Program studi" required error={form.errors.study_program_id}><Select required disabled={form.processing} value={form.data.study_program_id} onValueChange={value => form.setData('study_program_id', value)}><SelectTrigger><SelectValue placeholder="Pilih program studi" /></SelectTrigger><SelectContent>{studyPrograms.filter(program => (program.is_active && program.faculty?.is_active !== false) || String(program.id) === form.data.study_program_id).map(program => <SelectItem key={program.id} value={String(program.id)}>{program.degree} · {program.name}{program.is_active && program.faculty?.is_active !== false ? '' : ' (nonaktif)'}</SelectItem>)}</SelectContent></Select></FormField>
                    <FormField label="Mahasiswa aktif"><Switch checked={form.data.is_active} disabled={form.processing} onCheckedChange={value => form.setData('is_active', value)} /></FormField>
                </fieldset>
                <DialogFooter><Button type="button" variant="outline" disabled={form.processing} onClick={() => setOpen(false)}>Batal</Button><Button type="submit" disabled={form.processing}>{form.processing ? 'Menyimpan…' : 'Simpan Data'}</Button></DialogFooter>
            </form>
        </DialogContent></Dialog>
    </StaffLayout></>;
}
