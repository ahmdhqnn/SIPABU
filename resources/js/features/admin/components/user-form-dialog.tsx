import { useForm } from '@inertiajs/react';
import { FormField } from '@/shared/components/form-field';
import { Button } from '@/shared/ui/button';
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
import type { UserRole } from '@/shared/types/domain';

interface UserFormDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function UserFormDialog({ open, onOpenChange }: UserFormDialogProps) {
    const form = useForm<{
        name: string;
        email: string;
        role: UserRole;
        password: string;
    }>({
        name: '',
        email: '',
        role: 'verifier',
        password: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        form.post('/admin/users', {
            preserveScroll: true,
            onSuccess: () => {
                onOpenChange(false);
                form.reset();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Tambah Akun Petugas Keuangan</DialogTitle>
                    <DialogDescription>
                        Buat kredensial login baru untuk Staf Verifikator atau Kepala Bagian
                        Keuangan.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
<fieldset disabled={form.processing} className="min-w-0 space-y-4">
                    <FormField label="Nama Lengkap & Gelar" required error={form.errors.name}>
                        <Input
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            placeholder="Contoh: Rina Kartika, S.E."
                            required
                        />
                    </FormField>

                    <FormField label="Email Institusi" required error={form.errors.email}>
                        <Input
                            type="email"
                            value={form.data.email}
                            onChange={(e) => form.setData('email', e.target.value)}
                            placeholder="nama@unsap.ac.id"
                            required
                        />
                    </FormField>

                    <FormField label="Hak Akses" required error={form.errors.role}>
                        <Select
 disabled={form.processing}
                            value={form.data.role}
                            onValueChange={(v) => form.setData('role', v as UserRole)}
                        >
                            <SelectTrigger>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="verifier">Staf Verifikator</SelectItem>
                                <SelectItem value="admin">
                                    Super Admin / Kabag Keuangan
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </FormField>

                    <FormField
                        label="Kata Sandi Awal"
                        required
                        description="Minimal 12 karakter."
                        error={form.errors.password}
                    >
                        <Input
                            type="password"
                            value={form.data.password}
                            onChange={(e) => form.setData('password', e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </FormField>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Batal
                        </Button>
                        <Button type="submit" disabled={form.processing}>
                            Buat Akun Petugas
                        </Button>
                    </DialogFooter>
                </fieldset>
</form>
            </DialogContent>
        </Dialog>
    );
}
