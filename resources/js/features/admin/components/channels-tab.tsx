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
        <Card>
            <CardHeader className="border-b">
                <CardTitle className="text-base">Kanal Pembayaran Mitra Resmi Bank BJB</CardTitle>
                <CardDescription className="text-xs">
                    Seluruh kanal bermuara pada rekening penerimaan resmi Universitas Sebelas April
                    di Bank BJB.
                </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <Table>
                    <TableHeader className="bg-muted/40">
                        <TableRow>
                            <TableHead>Bank Mitra</TableHead>
                            <TableHead>Nama Kanal Pembayaran</TableHead>
                            <TableHead>Keterangan Dokumen Bukti</TableHead>
                            <TableHead>Status Aktif</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {channels.map((ch) => (
                            <TableRow key={ch.id}>
                                <TableCell className="font-semibold">
                                    {ch.bank_name ?? 'Bank BJB'}
                                </TableCell>
                                <TableCell className="font-medium">{ch.channel_name}</TableCell>
                                <TableCell className="text-xs text-muted-foreground">
                                    {ch.subtitle ?? '—'}
                                </TableCell>
                                <TableCell>
                                    <Switch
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
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
