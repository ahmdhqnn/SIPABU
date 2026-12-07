import { useState } from 'react';
import { CheckCircle2, Info, XCircle } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { getBjbGuideSlipSvg } from '@/features/student-portal/utils/bjb-slip-illustration';

interface BjbGuideDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function BjbGuideDialog({ open, onOpenChange }: BjbGuideDialogProps) {
    const [tab, setTab] = useState<'teller' | 'digi'>('teller');

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Panduan Visual Bukti Pembayaran Bank BJB</DialogTitle>
                    <DialogDescription>
                        Pastikan 4 elemen utama pada slip atau struk terlihat utuh dan tajam agar proses
                        verifikasi oleh Bagian Keuangan UNSAP dapat disetujui kurang dari 30 detik.
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={tab} onValueChange={(v) => setTab(v as 'teller' | 'digi')} className="mt-1">
                    <TabsList className="grid w-full grid-cols-2 sm:w-80">
                        <TabsTrigger value="teller">Slip Teller Bank BJB</TabsTrigger>
                        <TabsTrigger value="digi">BJB DIGI Mobile</TabsTrigger>
                    </TabsList>

                    <TabsContent value={tab} className="mt-4">
                        <div className="grid grid-cols-1 items-start gap-6 md:grid-cols-2">
                            <div className="flex items-center justify-center rounded-md border border-border bg-muted/40 p-4">
                                <img
                                    src={getBjbGuideSlipSvg(tab)}
                                    alt="Contoh Bukti Pembayaran Bank BJB"
                                    className="max-h-80 w-auto rounded-md border border-border"
                                />
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <h4 className="text-sm font-semibold">
                                        Checklist Wajib Terbaca ({tab === 'teller' ? 'Slip Kertas Teller' : 'Resi BJB DIGI'}):
                                    </h4>
                                    <ol className="mt-2.5 list-decimal space-y-2 pl-4 text-xs text-muted-foreground leading-relaxed">
                                        <li>
                                            <strong className="text-foreground">Nomor Validasi / Referensi BJB</strong>{' '}
                                            tercetak jelas tanpa silau cahaya atau tertutup jari.
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Tanggal & Waktu Transaksi</strong>{' '}
                                            sesuai dengan mutasi rekening koran Bank BJB.
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Total Nominal Setoran (Rp)</strong>{' '}
                                            sama persis dengan akumulasi rincian item pembayaran.
                                        </li>
                                        <li>
                                            <strong className="text-foreground">
                                                {tab === 'teller'
                                                    ? 'Stempel Cap Bank BJB & Paraf Teller'
                                                    : 'Indikator Status Transaksi Berhasil'}
                                            </strong>{' '}
                                            masuk penuh di dalam bingkai gambar.
                                        </li>
                                    </ol>
                                </div>

                                <Alert variant="success">
                                    <CheckCircle2 className="size-4" />
                                    <AlertTitle>Tips Foto Cepat Disetujui</AlertTitle>
                                    <AlertDescription>
                                        Letakkan slip di permukaan datar dengan pencahayaan merata. Sistem otomatis
                                        mengompres ukuran foto kamera HP menjadi &le; 500 KB.
                                    </AlertDescription>
                                </Alert>

                                <Alert variant="destructive">
                                    <XCircle className="size-4" />
                                    <AlertTitle>Hindari Penyebab Penolakan</AlertTitle>
                                    <AlertDescription>
                                        Jangan memotong tepi kertas slip, hindari foto buram/goyang, dan jangan
                                        mengunggah foto slip milik transaksi sebelumnya.
                                    </AlertDescription>
                                </Alert>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter className="pt-2">
                    <div className="mr-auto hidden items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                        <Info className="size-3.5" />
                        <span>Mendukung JPG, PNG, dan PDF resmi maks. 2 MB</span>
                    </div>
                    <Button type="button" onClick={() => onOpenChange(false)}>
                        Saya Mengerti
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
