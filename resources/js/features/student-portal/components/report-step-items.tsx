import { AlertTriangle, ArrowLeft, ArrowRight, Plus, Trash2 } from 'lucide-react';
import { FormField } from '@/shared/components/form-field';
import { Alert, AlertDescription } from '@/shared/ui/alert';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Input } from '@/shared/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/shared/ui/select';
import { formatCurrency } from '@/shared/lib/format';
import type { PaymentType } from '@/shared/types/domain';
import type { ReportItemInput } from '@/features/student-portal/hooks/use-report-wizard';

interface ReportStepItemsProps {
    items: ReportItemInput[];
    allowedPaymentTypes: PaymentType[];
    totalNominal: number;
    warnings: string[];
    errors: Partial<Record<string, string>>;
    onAddItem: () => void;
    onRemoveItem: (index: number) => void;
    onUpdateItem: (index: number, patch: Partial<ReportItemInput>) => void;
    onBack?: () => void;
    onNext?: () => void;
}

export function ReportStepItems({
    items,
    allowedPaymentTypes,
    totalNominal,
    warnings,
    errors,
    onAddItem,
    onRemoveItem,
    onUpdateItem,
    onBack,
    onNext,
}: ReportStepItemsProps) {
    const getPaymentType = (id: string) =>
        allowedPaymentTypes.find((pt) => pt.id === Number(id)) ?? null;

    return (
        <div className="space-y-5">
            {warnings.map((warning, idx) => (
                <Alert key={idx} variant="warning">
                    <AlertTriangle className="size-4" />
                    <AlertDescription className="text-xs">{warning}</AlertDescription>
                </Alert>
            ))}

            <div className="space-y-3.5">
                {items.map((item, idx) => {
                    const selectedPt = getPaymentType(item.payment_type_id);
                    const typeError = errors[`items.${idx}.payment_type_id`];
                    const amountError = errors[`items.${idx}.amount`];
                    const notesError = errors[`items.${idx}.notes`];

                    return (
                        <div
                            key={idx}
                            className="space-y-4 rounded-md border border-border/80 bg-transparent p-4 transition-colors"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex min-w-0 flex-wrap items-center gap-2">
                                    <Badge variant="secondary" className="font-mono text-xs">
                                        ITEM #{idx + 1}
                                    </Badge>
                                    {selectedPt?.requires_notes && (
                                        <Badge variant="outline" className="text-[11px]">
                                            Wajib Keterangan
                                        </Badge>
                                    )}
                                </div>
                                {items.length > 1 && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="h-7 px-2 text-xs text-destructive hover:text-destructive"
                                        onClick={() => onRemoveItem(idx)}
                                    >
                                        <Trash2 className="size-3.5" />
                                        <span>Hapus</span>
                                    </Button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 items-start gap-3.5 sm:grid-cols-2">
                                <FormField
                                    label="Jenis Pembayaran"
                                    htmlFor={`payment-type-${idx}`}
                                    required
                                    error={typeError}
                                >
                                    <Select
                                        value={item.payment_type_id}
                                        onValueChange={(val) =>
                                            onUpdateItem(idx, { payment_type_id: val })
                                        }
                                    >
                                        <SelectTrigger id={`payment-type-${idx}`}>
                                            <SelectValue placeholder="Pilih Jenis Pembayaran..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {allowedPaymentTypes.map((pt) => (
                                                <SelectItem key={pt.id} value={String(pt.id)}>
                                                    {pt.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </FormField>

                                <FormField
                                    label="Nominal Item (Rp)"
                                    htmlFor={`item-amount-${idx}`}
                                    required
                                    error={amountError}
                                >
                                    <Input
                                        id={`item-amount-${idx}`}
                                        type="number"
                                        min={1000}
                                        step={1}
                                        value={item.amount}
                                        onChange={(e) =>
                                            onUpdateItem(idx, { amount: e.target.value })
                                        }
                                        placeholder="Contoh: 2750000"
                                        className="font-mono"
                                    />
                                </FormField>
                            </div>

                            <FormField
                                label="Keterangan Rincian"
                                htmlFor={`item-notes-${idx}`}
                                required={Boolean(selectedPt?.requires_notes)}
                                error={notesError}
                                description={
                                    selectedPt?.note_hint ??
                                    (selectedPt?.requires_notes
                                        ? 'Wajib menjelaskan rincian pembayaran Dana Tambahan.'
                                        : 'Opsional — misal semester, jumlah SKS, atau keterangan tambahan.')
                                }
                            >
                                <Input
                                    id={`item-notes-${idx}`}
                                    value={item.notes}
                                    onChange={(e) => onUpdateItem(idx, { notes: e.target.value })}
                                    placeholder={
                                        selectedPt?.requires_notes
                                            ? 'Wajib diisi: jelaskan rincian Dana Tambahan...'
                                            : selectedPt?.code === 'SKS_FTI'
                                              ? 'Opsional: jumlah SKS (contoh: 4 SKS)'
                                              : 'Keterangan opsional...'
                                    }
                                />
                            </FormField>
                        </div>
                    );
                })}
            </div>

            <Button
                type="button"
                variant="outline"
                className="h-auto min-h-11 w-full whitespace-normal border-dashed py-3"
                onClick={onAddItem}
                disabled={items.length >= 24}
            >
                <Plus className="size-4" />
                <span>Tambah Jenis Pembayaran</span>
            </Button>

            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center border-y border-border bg-yellow-muted/35 px-4 py-3.5">
                <div>
                    <div className="text-xs font-medium text-foreground">
                        Total Nominal Slip ({items.length} item)
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                        Pastikan angka ini sama persis dengan nominal yang tertera di bukti pembayaran
                    </div>
                </div>
                <div className="max-w-full break-words font-mono text-xl font-bold text-foreground tabular-nums">
                    {formatCurrency(totalNominal)}
                </div>
            </div>

            {onNext && (
            <div className="flex flex-col-reverse justify-between gap-2 pt-2 sm:flex-row">
                <Button type="button" variant="outline" size="lg" onClick={onBack}>
                    <ArrowLeft className="size-4" />
                    <span>Kembali</span>
                </Button>
                <Button type="button" size="lg" className="h-auto min-h-11 whitespace-normal" onClick={onNext}>
                    <span>Lanjut ke Unggah Bukti</span>
                    <ArrowRight className="size-4" />
                </Button>
            </div>
            )}
        </div>
    );
}
