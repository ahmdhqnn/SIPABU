import { DataPagination, type PaginatedData } from '@/shared/components/data-pagination';
import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { KeyRound, Plus, Power } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { UserFormDialog } from '@/features/admin/components/user-form-dialog';
import { PageHeader } from '@/shared/components/page-header';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import { FormField } from '@/shared/components/form-field';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/shared/ui/dialog';
import { Card } from '@/shared/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import { getInitials } from '@/shared/lib/format';
import type { SharedPageProps, StaffUserDto } from '@/shared/types/domain';

interface UsersPageProps {
    users: PaginatedData<StaffUserDto>;
}

export default function Users({ users }: UsersPageProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [resetUser, setResetUser] = useState<StaffUserDto | null>(null);
    const passwordForm = useForm({ password: '', password_confirmation: '' });
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <>
            <Head title="Akun Petugas" />
            <StaffLayout activeNav="users">
                <PageHeader
                    title="Manajemen Akun Petugas"
                    description="Kelola akun petugas, hak akses, status akun, dan kata sandi."
                    actions={
                        <Button type="button" onClick={() => setDialogOpen(true)}>
                            <Plus className="size-4" />
                            <span>Tambah Petugas</span>
                        </Button>
                    }
                />

                <Card className="overflow-hidden py-0">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow>
                                <TableHead>Nama Petugas</TableHead>
                                <TableHead>Email Akun</TableHead>
                                <TableHead>Peran</TableHead>
                                <TableHead>Status Akun</TableHead>
                                <TableHead className="text-right">Aksi Keamanan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.data.map((staff) => {
                                const isSelf = staff.id === auth.user?.id;
                                return (
                                    <TableRow key={staff.id}>
                                        <TableCell>
                                            <div className="flex items-center gap-2.5">
                                                <Avatar className="size-8">
                                                    <AvatarFallback className="bg-yellow-muted text-yellow-ink font-semibold">
                                                        {getInitials(staff.name)}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <div className="font-medium">{staff.name}</div>
                                                    {isSelf && (
                                                        <span className="text-[11px] text-muted-foreground">
                                                            Akun Anda saat ini
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs">
                                            {staff.email}
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant={
                                                    staff.role === 'admin' ? 'default' : 'secondary'
                                                }
                                            >
                                                {staff.role === 'admin'
                                                    ? 'Administrator'
                                                    : 'Staf Verifikator'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <Badge
                                                variant="outline"
                                                className={
                                                    staff.is_active
                                                        ? 'border-yellow-deep/35 bg-yellow-muted/65 text-yellow-ink'
                                                        : 'border-destructive/30 bg-destructive/[0.07] text-destructive'
                                                }
                                            >
                                                {staff.is_active ? 'Aktif' : 'Nonaktif'}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="inline-flex items-center gap-2">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-8 text-xs"
                                                    onClick={() => { passwordForm.reset(); passwordForm.clearErrors(); setResetUser(staff); }}
                                                >
                                                    <KeyRound className="size-3.5" />
                                                    <span>Atur Ulang Kata Sandi</span>
                                                </Button>

                                                {!isSelf && (
                                                    <Button
                                                        type="button"
                                                        variant={
                                                            staff.is_active ? 'ghost' : 'secondary'
                                                        }
                                                        size="sm"
                                                        className="h-8 text-xs"
                                                        onClick={() =>
                                                            router.post(
                                                                `/admin/users/${staff.id}/toggle`,
                                                                {},
                                                                { preserveScroll: true }
                                                            )
                                                        }
                                                    >
                                                        <Power className="size-3.5" />
                                                        <span>
                                                            {staff.is_active
                                                                ? 'Nonaktifkan'
                                                                : 'Aktifkan'}
                                                        </span>
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                        <DataPagination page={users} />
                </Card>

                <Dialog open={Boolean(resetUser)} onOpenChange={(open) => { if (!open) { setResetUser(null); passwordForm.reset(); } }}>
                    <DialogContent>
                        <DialogHeader><DialogTitle>Atur Ulang Kata Sandi: {resetUser?.name}</DialogTitle>
                            <DialogDescription>Sesi aktif akun ini akan diakhiri. Sampaikan kata sandi baru kepada petugas melalui saluran pribadi.</DialogDescription></DialogHeader>
                        <form className="space-y-4" onSubmit={(event) => {
                            event.preventDefault();
                            if (resetUser) passwordForm.post(`/admin/users/${resetUser.id}/reset-password`, {
                                preserveScroll: true, onSuccess: () => { setResetUser(null); passwordForm.reset(); },
                            });
                        }}>
                            <FormField label="Kata sandi baru (minimal 12 karakter)" htmlFor="new-password" error={passwordForm.errors.password} required>
                                <Input id="new-password" type="password" autoComplete="new-password" value={passwordForm.data.password} onChange={(e) => passwordForm.setData('password', e.target.value)} minLength={12} required />
                            </FormField>
                            <FormField label="Ulangi kata sandi baru" htmlFor="confirm-password" required>
                                <Input id="confirm-password" type="password" autoComplete="new-password" value={passwordForm.data.password_confirmation} onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)} required />
                            </FormField>
                            <Button type="submit" disabled={passwordForm.processing}>Simpan kata sandi</Button>
                        </form>
                    </DialogContent>
                </Dialog>
                <UserFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
            </StaffLayout>
        </>
    );
}
