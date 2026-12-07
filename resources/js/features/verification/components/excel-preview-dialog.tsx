import { useEffect, useState } from 'react';
import { Download, FileSpreadsheet } from 'lucide-react';
import { LoadingScreen } from '@/shared/components/loading-screen';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/tabs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/shared/ui/table';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { formatCurrency } from '@/shared/lib/format';

interface SheetPreviewDto {
    name: string;
    headings: string[];
    rows: Array<Array<string | number | null>>;
}

interface ExcelPreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    queryString?: string;
}

const SHEET_DESCRIPTIONS: Record<number, string> = {
    0: 'Sheet 1 (Rekap_Per_Slip) — 1 baris merepresentasikan 1 transaksi/bukti pembayaran untuk rekonsiliasi mutasi rekening koran.',
    1: 'Sheet 2 (Rincian_Per_Item) — 1 baris merepresentasikan 1 pos biaya untuk input rekap SIAKAD & pembukuan anggaran.',
    2: 'Sheet 3 (Ringkasan_Summary) — Tabel agregat otomatis berdasarkan 24 Jenis Pembayaran dan 6 Fakultas UNSAP untuk laporan pimpinan.',
};

export function ExcelPreviewDialog({
    open,
    onOpenChange,
    queryString = '',
}: ExcelPreviewDialogProps) {
    const [error, setError] = useState('');
    const [previewCount, setPreviewCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [sheets, setSheets] = useState<SheetPreviewDto[]>([]);
    const [count, setCount] = useState(0);
    const [activeTab, setActiveTab] = useState('0');

    useEffect(() => {
        if (!open) return;
        let cancelled = false;
        setLoading(true);
        setError('');
        setSheets([]);
        setActiveTab('0');

        const url = `/export/preview${queryString ? `?${queryString}` : ''}`;
        fetch(url, { headers: { Accept: 'application/json' } })
            .then((res) => { if (!res.ok) throw new Error('Pratinjau tidak dapat dimuat. Periksa sesi login dan filter.'); return res.json(); })
            .then((json) => {
                if (cancelled) return;
                setSheets(json.sheets ?? []);
                setCount(json.count ?? 0);
                setPreviewCount(json.preview_count ?? 0);
            })
            .catch((error: unknown) => { if (!cancelled) setError(error instanceof Error ? error.message : 'Pratinjau tidak dapat dimuat.'); })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [open, queryString]);

    const handleDownload = () => {
        window.location.href = `/export/excel${queryString ? `?${queryString}` : ''}`;
    };

    const isCurrencyCell = (sheetIndex: number, colIndex: number, val: unknown): val is number => {
        if (typeof val !== 'number') return false;
        return sheetIndex < 2 ? colIndex === 10 : colIndex === 2 || colIndex === 3;
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-5xl max-h-[90vh] flex flex-col">
                <DialogHeader>
                    <div className="flex flex-wrap items-center gap-2">
                        <DialogTitle>Pratinjau Unduh Excel 3-Sheet (.xlsx)</DialogTitle>
                        <Badge variant="secondary">{count} slip terfilter · {previewCount} dalam pratinjau</Badge>
                    </div>
                    <DialogDescription>
                        Rekap laporan untuk pencocokan manual dengan mutasi rekening penerima oleh Bagian Keuangan UNSAP. Pratinjau dan ringkasannya memakai maksimal 50 slip pertama; unduhan memakai seluruh filter (maksimal 2.000 slip).
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-hidden py-1">
                    {loading ? (
                        <LoadingScreen
                            label="Menyiapkan pratinjau 3 sheet rekonsiliasi..."
                            sublabel="REKAP SLIP • RINCIAN ITEM • SUMMARY"
                            className="h-60"
                        />
                    ) : error ? (<p role="alert" className="p-4 text-sm text-destructive">{error}</p>) : sheets.length > 0 ? (
                        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col gap-3">
                            <TabsList className="w-full justify-start overflow-x-auto sm:w-fit">
                                {sheets.map((sheet, idx) => (
                                    <TabsTrigger key={sheet.name} value={String(idx)}>
                                        <span>{sheet.name}</span>
                                        <Badge variant="outline" className="ml-1 px-1.5 py-0 text-[10px]">
                                            {sheet.rows.length}
                                        </Badge>
                                    </TabsTrigger>
                                ))}
                            </TabsList>

                            {sheets.map((sheet, idx) => (
                                <TabsContent key={sheet.name} value={String(idx)} className="space-y-3 mt-0">
                                    <Alert className="py-2.5">
                                        <FileSpreadsheet className="size-4 text-primary" />
                                        <AlertDescription className="text-xs">
                                            {SHEET_DESCRIPTIONS[idx]}
                                        </AlertDescription>
                                    </Alert>

                                    <div className="max-h-[44vh] overflow-auto rounded-lg border">
                                        <Table pageSize={10}>
                                            <TableHeader className="bg-muted/70 sticky top-0 z-10">
                                                <TableRow>
                                                    {sheet.headings.map((heading, hIdx) => (
                                                        <TableHead key={hIdx} className="text-xs font-semibold">
                                                            {heading}
                                                        </TableHead>
                                                    ))}
                                                </TableRow>
                                            </TableHeader>
                                            <TableBody>
                                                {sheet.rows.length === 0 ? (
                                                    <TableRow>
                                                        <TableCell
                                                            colSpan={sheet.headings.length}
                                                            className="h-24 text-center text-xs text-muted-foreground"
                                                        >
                                                            Tidak ada baris data pada filter saat ini.
                                                        </TableCell>
                                                    </TableRow>
                                                ) : (
                                                    sheet.rows.map((row, rIdx) => (
                                                        <TableRow key={rIdx}>
                                                            {row.map((cell, cIdx) => {
                                                                const currency = isCurrencyCell(idx, cIdx, cell);
                                                                return (
                                                                    <TableCell
                                                                        key={cIdx}
                                                                        className={
                                                                            currency
                                                                                ? 'py-2.5 text-right font-mono text-xs font-medium'
                                                                                : 'py-2.5 text-xs'
                                                                        }
                                                                    >
                                                                        {currency
                                                                            ? formatCurrency(cell)
                                                                            : (cell ?? '—')}
                                                                    </TableCell>
                                                                );
                                                            })}
                                                        </TableRow>
                                                    ))
                                                )}
                                            </TableBody>
                                        </Table>
                                    </div>
                                </TabsContent>
                            ))}
                        </Tabs>
                    ) : (
                        <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                            Data pratinjau tidak tersedia.
                        </div>
                    )}
                </div>

                <DialogFooter className="border-t pt-4">
                    <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                        Tutup
                    </Button>
                    <Button type="button" onClick={handleDownload}>
                        <Download className="size-4" />
                        <span>Unduh Workbook .xlsx (3 Sheet)</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
