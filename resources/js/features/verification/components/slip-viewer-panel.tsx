import {
    Maximize2,
    RotateCcw,
    RotateCw,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { useSlipViewer } from '@/features/verification/hooks/use-slip-viewer';
import { CopyButton } from '@/shared/components/copy-button';
import { Button } from '@/shared/ui/button';
import { Card } from '@/shared/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/shared/ui/dialog';
import { formatCurrency, formatShortHash } from '@/shared/lib/format';
import type { InspectorReportDto } from '@/shared/types/domain';

interface SlipViewerPanelProps {
    report: InspectorReportDto;
}

export function SlipViewerPanel({ report }: SlipViewerPanelProps) {
    const viewer = useSlipViewer(report.id);
    const isPdf = report.slip_file_mime === 'application/pdf';

    return (
        <>
            <Card className="min-w-0 overflow-hidden border bg-card text-card-foreground py-0 gap-0">
                {/* Viewer Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/50 px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-1">
                        {!isPdf && (
                            <>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="size-7 text-foreground hover:bg-accent hover:text-accent-foreground"
                                    onClick={() => viewer.adjustZoom(-0.25)}
                                    title="Perkecil"
                                >
                                    <ZoomOut className="size-3.5" />
                                </Button>
                                <span className="min-w-11 text-center font-mono text-xs text-foreground">
                                    {Math.round(viewer.zoom * 100)}%
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="size-7 text-foreground hover:bg-accent hover:text-accent-foreground"
                                    onClick={() => viewer.adjustZoom(0.25)}
                                    title="Perbesar"
                                >
                                    <ZoomIn className="size-3.5" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="size-7 text-foreground hover:bg-accent hover:text-accent-foreground"
                                    onClick={() => viewer.adjustRotate(-90)}
                                    title="Putar Kiri 90°"
                                >
                                    <RotateCcw className="size-3.5" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="size-7 text-foreground hover:bg-accent hover:text-accent-foreground"
                                    onClick={() => viewer.adjustRotate(90)}
                                    title="Putar Kanan 90°"
                                >
                                    <RotateCw className="size-3.5" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 px-2 text-xs text-foreground hover:bg-accent hover:text-accent-foreground"
                                    onClick={viewer.resetTransform}
                                >
                                    Reset
                                </Button>
                            </>
                        )}
                        {isPdf && (
                            <span className="px-2 text-xs font-medium text-muted-foreground">
                                Bukti pembayaran (PDF)
                            </span>
                        )}
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 px-2.5 text-xs text-foreground hover:bg-accent hover:text-accent-foreground"
                        onClick={() => viewer.setFullscreenOpen(true)}
                    >
                        <Maximize2 className="size-3.5" />
                        <span>Layar Penuh</span>
                    </Button>
                </div>

                {/* Interactive Stage */}
                <div
                    className="relative flex h-[460px] select-none items-center justify-center overflow-hidden bg-muted/30 cursor-grab active:cursor-grabbing"
                    onMouseDown={isPdf ? undefined : viewer.handleMouseDown}
                    onWheel={isPdf ? undefined : viewer.handleWheel}
                >
                    {isPdf ? (
                        <iframe
                            src={report.slip_url}
                            title={`Slip PDF ${report.report_code}`}
                            className="h-full w-full border-0 bg-white"
                        />
                    ) : (
                        <img
                            src={report.slip_url}
                            alt={`Bukti Slip ${report.report_code}`}
                            loading="eager"
                            decoding="sync"
                            draggable={false}
                            className="pointer-events-none max-h-[88%] max-w-[88%] rounded-md border border-border transition-transform duration-75"
                            style={{
                                transform: `translate(${viewer.pan.x}px, ${viewer.pan.y}px) scale(${viewer.zoom}) rotate(${viewer.rotate}deg)`,
                            }}
                        />
                    )}
                </div>

                {/* Cryptographic Metadata Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/50 px-3.5 py-2 text-[11px] text-muted-foreground">
                    <span>
                        Berkas pembayaran · {report.slip_file_mime} ({report.slip_file_size_kb} KB)
                    </span>
                    <div className="flex items-center gap-1.5">
                        <span className="font-mono">
                            Identitas berkas: {formatShortHash(report.slip_file_hash, 16)}
                        </span>
                        <CopyButton
                            value={report.slip_file_hash}
                            size="icon-sm"
                            variant="ghost"
                            className="size-6 text-foreground hover:bg-accent hover:text-accent-foreground"
                        />
                    </div>
                </div>
            </Card>

            {/* Fullscreen Modal */}
            <Dialog open={viewer.fullscreenOpen} onOpenChange={viewer.setFullscreenOpen}>
                <DialogContent className="sm:max-w-5xl max-h-[92vh] flex flex-col">
                    <DialogHeader>
                        <DialogTitle className="font-mono text-base">
                            {report.report_code} — {report.student_name}
                        </DialogTitle>
                        <DialogDescription className="text-xs">
                            No. Referensi Transaksi: <strong className="font-mono">{report.reference_number}</strong> •
                            Total: <strong>{formatCurrency(report.total_amount)}</strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-1 items-center justify-center overflow-auto rounded-lg border bg-muted/30 p-4 min-h-[65vh]">
                        {isPdf ? (
                            <iframe
                                src={report.slip_url}
                                title={`Fullscreen Slip ${report.report_code}`}
                                className="h-[70vh] w-full rounded bg-white"
                            />
                        ) : (
                            <img
                                src={report.slip_url}
                                alt="Bukti Slip Fullscreen"
                                className="max-h-[74vh] max-w-full rounded-md object-contain"
                            />
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
