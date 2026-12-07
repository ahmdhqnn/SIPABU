import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/ui/dialog';
import { FormField } from '@/shared/components/form-field';
import { Alert, AlertDescription } from '@/shared/ui/alert';
const TYPES = { students: 'Mahasiswa', faculties: 'Fakultas', 'study-programs': 'Program Studi', 'payment-types': 'Jenis Pembayaran', channels: 'Rekening Pembayaran' };
type ImportType = keyof typeof TYPES;
export function DataImportDialog({ initialType = 'faculties', studentsOnly = false }: { initialType?: ImportType; studentsOnly?: boolean }) {
    const [open, setOpen] = useState(false);
    const [type, setType] = useState<ImportType>(initialType);
    const [fileKey, setFileKey] = useState(0);
    const form = useForm<{ file: File | null }>({ file: null });
    const clear = () => { form.reset(); form.clearErrors(); setFileKey(value => value + 1); };
    return <Dialog open={open} onOpenChange={next => { if (!form.processing) { setOpen(next); clear(); } }}>
        <DialogTrigger asChild><Button variant="outline"><FileSpreadsheet />Impor Excel</Button></DialogTrigger>
        <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>Impor Data Excel</DialogTitle><DialogDescription>Unduh templat, isi lembar Data, lalu unggah berkas yang telah dilengkapi.</DialogDescription></DialogHeader>
            <form className="min-w-0 space-y-5" onSubmit={e => { e.preventDefault(); form.post(`/admin/imports/${type}`, { preserveScroll: true, onSuccess: () => { setOpen(false); clear(); } }); }}>
                {!studentsOnly && <FormField label="Jenis data"><Select value={type} disabled={form.processing} onValueChange={value => { setType(value as ImportType); clear(); }}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{Object.entries(TYPES).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></FormField>}
                <Button asChild variant="outline" className="h-auto min-h-9 w-full whitespace-normal"><a href={`/admin/imports/${type}/template`}><Download />Unduh Templat {TYPES[type]}</a></Button>
                <Alert><AlertDescription>{type === 'channels' ? 'Rekening dengan bank dan metode yang sama akan diperbarui. Periksa nomor dan nama pemilik rekening sebelum mengimpor.' : 'Impor menambahkan data baru. Kode atau NIM yang sudah terdaftar akan ditolak. Gunakan menu Ubah untuk memperbarui data.'} Jika ada baris salah, seluruh impor dibatalkan. Rincian pengisian tersedia pada lembar Panduan.</AlertDescription></Alert>
                <FormField label="Berkas Excel" required error={form.errors.file} description="Format .xlsx, maksimal 2 MB dan 1.000 baris. Gunakan format Teks untuk NIM dan nomor rekening."><Input key={fileKey} type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" disabled={form.processing} required onChange={e => form.setData('file', e.target.files?.[0] ?? null)} /></FormField>
                <DialogFooter><Button type="button" variant="outline" disabled={form.processing} onClick={() => setOpen(false)}>Batal</Button><Button type="submit" disabled={form.processing || !form.data.file}>{form.processing ? 'Memeriksa dan menyimpan…' : 'Impor Data'}</Button></DialogFooter>
            </form>
        </DialogContent>
    </Dialog>;
}
