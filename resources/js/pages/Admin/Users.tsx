import { useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';
import { KeyRound, Plus, Power } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { UserFormDialog } from '@/features/admin/components/user-form-dialog';
import { PageHeader } from '@/shared/components/page-header';
import { Avatar, AvatarFallback } from '@/shared/ui/avatar';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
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
    users: StaffUserDto[];
}

export default function Users({ users }: UsersPageProps) {
    const { auth } = usePage<SharedPageProps>().props;
    const [dialogOpen, setDialogOpen] = useState(false);

    return (
        <>
            <Head title="Akun Petugas" />
            <StaffLayout activeNav="users">
                <PageHeader
                    eyebrow="04 / HAK AKSES PETUGAS"
                    title="Manajemen Akun Petugas"
                    description="Atur hak akses Staf Verifikator dan Kepala Bagian Keuangan (RBAC), nonaktifkan akun, atau terbitkan kata sandi sementara."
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
                                <TableHead>Email Login</TableHead>
                                <TableHead>Peran (RBAC)</TableHead>
                                <TableHead>Status Akun</TableHead>
                                <TableHead className="text-right">Aksi Keamanan</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.map((staff) => {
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
                                                    ? 'Super Admin'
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
                                                    onClick={() =>
                                                        router.post(
                                                            `/admin/users/${staff.id}/reset-password`,
                                                            {},
                                                            { preserveScroll: true }
                                                        )
                                                    }
                                                >
                                                    <KeyRound className="size-3.5" />
                                                    <span>Reset Password</span>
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
                </Card>

                <UserFormDialog open={dialogOpen} onOpenChange={setDialogOpen} />
            </StaffLayout>
        </>
    );
}
