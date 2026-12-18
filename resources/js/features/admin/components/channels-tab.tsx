import { RecordEditDialog } from './record-edit-dialog';
import { router } from '@inertiajs/react';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Switch } from '@/shared/ui/switch';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import type { PaymentChannel } from '@/shared/types/domain';

interface ChannelsTabProps {
    channels: PaymentChannel[];
}

export function ChannelsTab({ channels }: ChannelsTabProps) {
    return (
        <Card className="gap-0 overflow-hidden">
            <CardHeader className="border-b">
                <CardTitle className="text-base">Rekening dan Metode Pembayaran</CardTitle>
                <CardDescription className="text-xs">
                    Kelola rekening penerima dan metode pembayaran. Kanal aktif baru tersedia untuk mahasiswa setelah nomor dan pemilik rekening diisi dari informasi resmi universitas.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <Table pageSize={10}>
                    <TableHeader className="bg-muted/40">
                        <TableRow>
                            <TableHead>Bank Tujuan</TableHead>
                            <TableHead>Nama Kanal Pembayaran</TableHead>
                            <TableHead>Rekening Penerima</TableHead>
                            <TableHead>Status Aktif</TableHead><TableHead className="text-right">Tindakan</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {channels.map((ch) => (
                            <TableRow key={ch.id}>
                                <TableCell className="font-semibold">
                                    {ch.bank_name ?? '—'}
                                </TableCell>
                                <TableCell className="font-medium">{ch.channel_name}{ch.is_active && (!ch.account_number || !ch.account_holder) && <p className="mt-1 text-xs font-normal text-destructive">Belum siap digunakan</p>}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    <p className="font-medium text-foreground">{ch.account_number || 'Belum diatur'}</p>
                                    <p className="mt-1">{ch.account_holder || 'Lengkapi rekening penerima'}</p>
                                </TableCell>
                                <TableCell>
                                    <Switch
                                        aria-label={`Aktifkan ${ch.channel_name}`}
                                        checked={Boolean(ch.is_active)}
                                        onCheckedChange={() =>
                                            router.post(
                                                `/admin/channels/${ch.id}/toggle`,
                                                {},
                                                { preserveScroll: true }
                                            )
                                        }
                                    />
                                </TableCell>
                                <TableCell className="text-right"><RecordEditDialog title="Ubah Rekening Pembayaran" url={`/admin/channels/${ch.id}`} values={{ channel_name: ch.channel_name, subtitle: ch.subtitle ?? '', account_number: ch.account_number ?? '', account_holder: ch.account_holder ?? '' }} fields={[
                                    { key: 'channel_name', label: 'Metode pembayaran', required: true, maxLength: 100 },
                                    { key: 'account_number', label: 'Nomor rekening', maxLength: 60 },
                                    { key: 'account_holder', label: 'Nama pemilik rekening' },
                                    { key: 'subtitle', label: 'Keterangan', maxLength: 255 },
                                ]} /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
