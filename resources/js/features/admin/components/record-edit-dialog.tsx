import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Pencil } from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/ui/dialog';

interface EditField {
    key: string;
    label: string;
    required?: boolean;
    maxLength?: number;
    options?: { value: string; label: string }[];
}
interface RecordEditDialogProps {
    title: string;
    url: string;
    values: Record<string, string>;
    fields: EditField[];
}
export function RecordEditDialog({ title, url, values, fields }: RecordEditDialogProps) {
    const [open, setOpen] = useState(false);
    const form = useForm<Record<string, string>>(values);
    const changeOpen = (next: boolean) => {
        if (form.processing) return;
        if (next) { form.setData(values); form.clearErrors(); }
        setOpen(next);
    };
    return <Dialog open={open} onOpenChange={changeOpen}>
        <Button variant="outline" size="sm" onClick={() => changeOpen(true)} aria-label={title}><Pencil className="size-3.5" />Ubah</Button>
        <DialogContent>
            <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>Periksa data sebelum menyimpan perubahan.</DialogDescription></DialogHeader>
            <form onSubmit={e => { e.preventDefault(); form.patch(url, { preserveScroll: true, onSuccess: () => setOpen(false) }); }} className="space-y-5">
                <fieldset disabled={form.processing} className="space-y-4">
                    {fields.map(field => <FormField key={field.key} label={field.label} required={field.required} error={form.errors[field.key]}>
                        {field.options ? <Select value={form.data[field.key]} onValueChange={v => form.setData(field.key, v)} disabled={form.processing}>
                            <SelectTrigger><SelectValue placeholder="Pilih salah satu" /></SelectTrigger>
                            <SelectContent>{field.options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
                        </Select> : <Input value={form.data[field.key]} onChange={e => form.setData(field.key, e.target.value)} required={field.required} maxLength={field.maxLength ?? 150} />}
                    </FormField>)}
                </fieldset>
                <DialogFooter><Button variant="outline" type="button" disabled={form.processing} onClick={() => changeOpen(false)}>Batal</Button><Button disabled={form.processing} type="submit">{form.processing ? 'Menyimpan…' : 'Simpan Perubahan'}</Button></DialogFooter>
            </form>
        </DialogContent>
    </Dialog>;
}
