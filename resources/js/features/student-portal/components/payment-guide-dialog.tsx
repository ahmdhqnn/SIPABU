import { useState } from 'react';
import { ArrowLeft, CheckCircle2, Info, XCircle, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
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
import { getPaymentGuideSlipSvg } from '@/features/student-portal/utils/payment-slip-illustration';

interface PaymentGuideDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function PaymentGuideDialog({ open, onOpenChange }: PaymentGuideDialogProps) {
    const [tab, setTab] = useState<'teller' | 'digi'>('teller');

    const [expanded, setExpanded] = useState(false);
    const [zoom, setZoom] = useState(1);
    const close = (nextOpen: boolean) => {
        if (!nextOpen) { setExpanded(false); setZoom(1); }
        onOpenChange(nextOpen);
    };

    if (expanded) return (
        <Dialog open={open} onOpenChange={close}>
            <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-5xl">
                <DialogHeader>
                    <DialogTitle>Contoh Bukti {tab === 'teller' ? 'Setoran Teller' : 'Transfer'}</DialogTitle>
                    <DialogDescription>Perbesar untuk membaca rincian. Geser gambar untuk melihat bagian lainnya.</DialogDescription>
                </DialogHeader>
                <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon-sm" aria-label="Perkecil contoh" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - 0.5))}><ZoomOut /></Button>
                        <span aria-live="polite" className="w-12 text-center text-xs tabular-nums">{zoom * 100}%</span>
                        <Button variant="outline" size="icon-sm" aria-label="Perbesar contoh" disabled={zoom >= 4} onClick={() => setZoom(value => Math.min(4, value + 0.5))}><ZoomIn /></Button>
                        <Button variant="outline" size="icon-sm" aria-label="Atur ulang ukuran contoh" disabled={zoom === 1} onClick={() => setZoom(1)}><RotateCcw /></Button>
                    </div>
                </div>
                <div tabIndex={0} role="region" aria-label="Contoh bukti pembayaran yang dapat digulir" className="min-h-0 overflow-auto rounded-md border bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring">
                    <img src={getPaymentGuideSlipSvg(tab)} alt={`Ilustrasi bukti ${tab === 'teller' ? 'setoran teller' : 'transfer'}`} className="block max-w-none" style={{ width: `${zoom * 100}%` }} />
                </div>
                <Button variant="outline" className="w-full shrink-0" onClick={() => setExpanded(false)}><ArrowLeft />Kembali ke Panduan</Button>
            </DialogContent>
        </Dialog>
    );

    return (
        <Dialog open={open} onOpenChange={close}>
            <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Panduan Bukti Pembayaran</DialogTitle>
                    <DialogDescription>
                        Unggah bukti yang utuh dan terbaca. Cocokkan rekening penerima dengan informasi resmi kampus sebelum melakukan pembayaran.
                    </DialogDescription>
                </DialogHeader>

                <Tabs value={tab} onValueChange={(v) => setTab(v as 'teller' | 'digi')} className="mt-1">
                    <TabsList className="mx-auto grid w-full grid-cols-2 sm:w-80">
                        <TabsTrigger value="teller">Teller</TabsTrigger>
                        <TabsTrigger value="digi">Transfer</TabsTrigger>
                    </TabsList>

                    <TabsContent value={tab} className="mt-4">
                        <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2">
                            <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-border bg-muted/40 p-4">
                                <img
                                    src={getPaymentGuideSlipSvg(tab)}
                                    alt="Contoh Bukti Pembayaran"
                                    className="max-h-72 max-w-full w-auto object-contain rounded-md border border-border"
                                />
                                <Button variant="outline" size="sm" onClick={() => { setZoom(1); setExpanded(true); }}><ZoomIn className="size-4" />Perbesar Contoh</Button>
                            </div>

                            <div className="flex flex-col justify-center space-y-4">
                                <div>
                                    <h4 className="text-sm font-semibold">
                                        Informasi yang Harus Terbaca
                                    </h4>
                                    <ol className="mt-2.5 list-decimal space-y-2 pl-4 text-xs text-muted-foreground leading-relaxed">
                                        <li>
                                            <strong className="text-foreground">Nomor Validasi / Referensi Transaksi</strong>{' '}
                                            tercetak jelas tanpa silau cahaya atau tertutup jari.
                                        </li>
                                        <li><strong className="text-foreground">Bank, nomor rekening, dan nama penerima</strong> terlihat dan sesuai rekening resmi kampus.</li>
                                        <li>
                                            <strong className="text-foreground">Tanggal & Waktu Transaksi</strong>{' '}
                                            tercantum dengan jelas.
                                        </li>
                                        <li>
                                            <strong className="text-foreground">Total Nominal Setoran (Rp)</strong>{' '}
                                            sesuai dengan jumlah pembayaran yang dilaporkan.
                                        </li>
                                        <li>
                                            <strong className="text-foreground">
                                                {tab === 'teller'
                                                    ? 'Validasi Teller'
                                                    : 'Indikator Status Transaksi Berhasil'}
                                            </strong>{' '}
                                            masuk penuh di dalam bingkai gambar.
                                        </li>
                                    </ol>
                                </div>

                            </div>
                        </div>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                <Alert variant="success">
                                    <CheckCircle2 className="size-4" />
                                    <AlertTitle>Tips Foto yang Terbaca</AlertTitle>
                                    <AlertDescription>
                                        Letakkan bukti pembayaran di permukaan datar dengan pencahayaan merata. Pastikan tulisan tetap terbaca.
                                    </AlertDescription>
                                </Alert>

                                <Alert variant="destructive">
                                    <XCircle className="size-4" />
                                    <AlertTitle>Hindari Kesalahan Unggah</AlertTitle>
                                    <AlertDescription>
                                        Jangan memotong tepi kertas slip, hindari foto buram/goyang, dan jangan
                                        mengunggah foto slip milik transaksi sebelumnya.
                                    </AlertDescription>
                                </Alert>
                        </div>
                    </TabsContent>
                </Tabs>

                <DialogFooter className="pt-2">
                    <div className="mr-auto flex items-center gap-1.5 text-xs text-muted-foreground sm:flex">
                        <Info className="size-3.5" />
                        <span>Format JPG, PNG, atau PDF; ukuran maksimal 2 MB</span>
                    </div>
                    <Button type="button" onClick={() => close(false)}>
                        Saya Mengerti
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
