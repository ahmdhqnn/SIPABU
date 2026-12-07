import { useMemo, useState } from 'react';
import { Head } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { StaffLayout } from '@/layouts/staff-layout';
import { FormField } from '@/shared/components/form-field';
import { PageHeader } from '@/shared/components/page-header';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/shared/ui/card';
import { Input } from '@/shared/ui/input';

interface QrPosterPageProps {
    defaultUrl: string;
    qrSvg?: string;
}

export default function QrPoster({ defaultUrl }: QrPosterPageProps) {
    const [targetUrl, setTargetUrl] = useState(
        defaultUrl || 'https://sipabu.unsap.ac.id/lapor'
    );
    const [title, setTitle] = useState('Lapor Bukti Bayar Bank BJB');
    const [subtitle, setSubtitle] = useState(
        'Pindai QR Code untuk melapor bukti bayar tanpa antre di loket'
    );
    const [locationLabel, setLocationLabel] = useState(
        'Loket Bagian Keuangan — Kampus 1 UNSAP Sumedang'
    );

    const liveSvgUrl = useMemo(
        () => `/admin/qr-poster/svg?url=${encodeURIComponent(targetUrl)}&size=240`,
        [targetUrl]
    );
    const downloadSvgUrl = useMemo(
        () => `/admin/qr-poster/svg?url=${encodeURIComponent(targetUrl)}&size=900&download=1`,
        [targetUrl]
    );

    return (
        <>
            <Head title="Generator Poster QR Code" />
            <StaffLayout activeNav="qr">
                <div className="no-print">
                    <PageHeader
                        eyebrow="06 / GENERATOR POSTER QR"
                        title="Generator Poster QR Code Kampus"
                        description="Hasilkan poster QR Code siap cetak (A4 / A5) maupun vektor SVG untuk ditempel di loket keuangan dan mading fakultas."
                    />
                </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[0.95fr_1.05fr]">
                    {/* Configuration Form (Hidden when printing) */}
                    <Card className="no-print">
                        <CardHeader className="border-b">
                            <CardTitle className="text-base">Konfigurasi Teks &amp; Tautan</CardTitle>
                            <CardDescription className="text-xs">
                                QR Code dihasilkan langsung secara vektor presisi tinggi di sisi
                                server.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4 pt-6">
                            <FormField label="URL Tujuan QR Code" htmlFor="qr-url">
                                <Input
                                    id="qr-url"
                                    value={targetUrl}
                                    onChange={(e) => setTargetUrl(e.target.value)}
                                    className="font-mono"
                                />
                            </FormField>

                            <FormField label="Judul Utama Poster" htmlFor="qr-title">
                                <Input
                                    id="qr-title"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                />
                            </FormField>

                            <FormField label="Subjudul Instruksi" htmlFor="qr-subtitle">
                                <Input
                                    id="qr-subtitle"
                                    value={subtitle}
                                    onChange={(e) => setSubtitle(e.target.value)}
                                />
                            </FormField>

                            <FormField label="Label Lokasi Penempelan" htmlFor="qr-loc">
                                <Input
                                    id="qr-loc"
                                    value={locationLabel}
                                    onChange={(e) => setLocationLabel(e.target.value)}
                                />
                            </FormField>

                            <div className="flex flex-wrap gap-2.5 pt-2">
                                <Button asChild>
                                    <a href={downloadSvgUrl}>
                                        <Download className="size-4" />
                                        <span>Unduh QR Vektor (.SVG)</span>
                                    </a>
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.print()}
                                >
                                    <Printer className="size-4" />
                                    <span>Cetak Poster A4</span>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Live Printable Editorial Poster Sheet */}
                    <div className="flex justify-center">
                        <Card className="w-full max-w-md gap-0 overflow-hidden rounded-lg border border-neutral-200 bg-white py-0 text-neutral-950">
                            <div className="ambient-yellow-subtle border-b border-neutral-200 px-7 py-7 text-center">
                                <img
                                    src="/assets/logo/unsap_logo.png"
                                    alt="Logo Universitas Sebelas April"
                                    className="mx-auto mb-3 size-14 object-contain"
                                />
                                <div className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-neutral-600">
                                    SIPABU • UNIVERSITAS SEBELAS APRIL
                                </div>
                                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-neutral-950">
                                    {title}
                                </h2>
                                <p className="mt-1 text-xs text-neutral-600">{subtitle}</p>
                            </div>
                            <div className="h-[2px] bg-yellow-bright" />

                            <CardContent className="space-y-5 p-8 text-center">
                                <div className="mx-auto inline-flex flex-col items-center rounded-md border border-neutral-200 bg-white p-4">
                                    <img
                                        src={liveSvgUrl}
                                        alt="QR Code SIPABU UNSAP"
                                        className="size-56"
                                    />
                                </div>

                                <div className="space-y-1">
                                    <Badge
                                        variant="outline"
                                        className="border-neutral-200 bg-neutral-50 font-mono text-xs text-neutral-800"
                                    >
                                        {targetUrl}
                                    </Badge>
                                </div>

                                <div className="grid grid-cols-3 divide-x divide-neutral-200 border-y border-neutral-200 py-3 text-[11px] text-neutral-600">
                                    <div className="px-2">
                                        <div className="font-mono font-semibold text-neutral-950">
                                            01. Pindai QR
                                        </div>
                                        <div>Buka portal resmi</div>
                                    </div>
                                    <div className="px-2">
                                        <div className="font-mono font-semibold text-neutral-950">
                                            02. Unggah Slip
                                        </div>
                                        <div>Kompresi otomatis</div>
                                    </div>
                                    <div className="px-2">
                                        <div className="font-mono font-semibold text-neutral-950">
                                            03. Bukti Sah
                                        </div>
                                        <div>Sertifikat QR lunas</div>
                                    </div>
                                </div>

                                <div className="pt-1 text-xs">
                                    <div className="font-semibold text-neutral-950">
                                        {locationLabel}
                                    </div>
                                    <div className="mt-0.5 font-mono text-[10px] text-neutral-500">
                                        BANK BJB • TELLER / BJB DIGI / ATM / TRANSFER ANTARBANK
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </StaffLayout>
        </>
    );
}
