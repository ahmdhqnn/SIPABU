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
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import type { AcademicPeriod, SemesterType } from '@/shared/types/domain';

interface PeriodsTabProps {
    periods: AcademicPeriod[];
}

export function PeriodsTab({ periods }: PeriodsTabProps) {
    const [dialogOpen, setDialogOpen] = useState(false);

    const form = useForm<{
        code: string;
        name: string;
        semester_type: SemesterType;
    }>({
        code: '',
        name: '',
        semester_type: 'ganjil',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/periods', {
            preserveScroll: true,
            onSuccess: () => {
                setDialogOpen(false);
                form.reset();
            },
        });
    };

    return (
        <>
            <Card className="gap-0 overflow-hidden">
                <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b">
                    <div>
                        <CardTitle className="text-base">
                            Periode Akademik dan Pelaporan
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Aktifkan periode yang sesuai, lalu buka pelaporan setelah data pembayaran lengkap. Periode baru dan periode yang baru diaktifkan tetap ditutup. Jika data wajib menjadi tidak lengkap, penerimaan berhenti sampai diperbaiki.
                        </CardDescription>
                    </div>
                    <Button type="button" size="sm" onClick={() => setDialogOpen(true)}>
                        <Plus className="size-4" />
                        <span>Tambah Periode</span>
                    </Button>
                </CardHeader>
                <CardContent className="p-0">
                    <Table pageSize={10}>
                        <TableHeader className="bg-muted/40">
                            <TableRow>
                                <TableHead>Kode</TableHead>
                                <TableHead>Nama Periode</TableHead>
                                <TableHead>Jenis Semester</TableHead>
                                <TableHead>Status Periode</TableHead>
                                <TableHead>Formulir Mahasiswa</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {periods.map((period) => (
                                <TableRow key={period.id}>
                                    <TableCell className="font-mono font-semibold">
                                        {period.code}
                                    </TableCell>
                                    <TableCell className="font-medium">{period.name}<div className="mt-2"><RecordEditDialog title="Ubah Periode Akademik" url={`/admin/periods/${period.id}`} values={{ name: period.name }} fields={[{ key: 'name', label: 'Nama periode', required: true, maxLength: 100 }]} /></div></TableCell>
                                    <TableCell className="capitalize">
                                        <Badge variant="outline">{period.semester_type}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        {period.is_active ? (
                                            <Badge
                                                variant="outline"
                                                className="border-yellow-deep/35 bg-yellow-muted/70 text-yellow-ink"
                                            >
                                                Periode Aktif
                                            </Badge>
                                        ) : (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="h-7 text-xs"
                                                onClick={() =>
                                                    router.post(
                                                        `/admin/periods/${period.id}/activate`,
                                                        {},
                                                        { preserveScroll: true }
                                                    )
                                                }
                                            >
                                                Jadikan Aktif
                                            </Button>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2.5">
                                            <Switch
                                                aria-label={`Buka pelaporan ${period.name}`}
                                                checked={period.is_active && period.is_open_for_submission}
                                                disabled={!period.is_active}
                                                onCheckedChange={() =>
                                                    router.post(
                                                        `/admin/periods/${period.id}/toggle-submission`,
                                                        {},
                                                        { preserveScroll: true }
                                                    )
                                                }
                                            />
                                            <span
                                                className={
                                                    period.is_active && period.is_open_for_submission
                                                        ? 'text-xs font-medium text-foreground'
                                                        : 'text-xs font-medium text-destructive'
                                                }
                                            >
                                                {period.is_active && period.is_open_for_submission
                                                    ? 'Dibuka'
                                                    : 'Ditutup'}
                                            </span>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Tambah Periode Akademik</DialogTitle>
                        <DialogDescription>
                            Tambahkan semester akademik baru untuk pengelompokan laporan dan arsip
                            slip.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
<fieldset disabled={form.processing} className="min-w-0 space-y-4">
                        <FormField label="Kode Periode" required error={form.errors.code}>
                            <Input
                                value={form.data.code}
                                onChange={(e) => form.setData('code', e.target.value)}
                                placeholder="Contoh: 20262"
                                className="font-mono"
                                required
                            />
                        </FormField>
                        <FormField label="Nama Periode" required error={form.errors.name}>
                            <Input
                                value={form.data.name}
                                onChange={(e) => form.setData('name', e.target.value)}
                                placeholder="Contoh: 2026/2027 Genap"
                                required
                            />
                        </FormField>
                        <FormField
                            label="Jenis Semester"
                            required
                            error={form.errors.semester_type}
                        >
                            <Select
 disabled={form.processing}
                                value={form.data.semester_type}
                                onValueChange={(v) =>
                                    form.setData('semester_type', v as SemesterType)
                                }
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ganjil">Ganjil</SelectItem>
                                    <SelectItem value="genap">Genap</SelectItem>
                                    <SelectItem value="pendek">Pendek / Antara</SelectItem>
                                </SelectContent>
                            </Select>
                        </FormField>
                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogOpen(false)}
                            >
                                Batal
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                Simpan Periode
                            </Button>
                        </DialogFooter>

</fieldset>
</form>
                </DialogContent>
            </Dialog>
        </>
    );
}
