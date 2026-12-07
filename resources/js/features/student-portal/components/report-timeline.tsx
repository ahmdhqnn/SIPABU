import { AUDIT_ACTION_LABELS, reportStatusLabel } from '@/shared/constants/domain';
import { Button } from '@/shared/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/shared/ui/collapsible';
import { cn } from '@/shared/lib/cn';
import { formatCurrency } from '@/shared/lib/format';
import type { ReportLogDto } from '@/shared/types/domain';

interface ReportTimelineProps {
    logs: ReportLogDto[];
}

export function ReportTimeline({ logs }: ReportTimelineProps) {
    if (!logs || logs.length === 0) {
        return (
            <p className="text-xs text-muted-foreground">Belum ada riwayat aktivitas tercatat.</p>
        );
    }

    return (
        <div className="relative space-y-4 border-l-2 border-border pl-4 ml-1.5">
            {logs.map((log) => {
                const dotColor =
                    log.new_status === 'VERIFIED'
                        ? 'bg-foreground ring-foreground/15'
                        : log.new_status === 'REJECTED'
                          ? 'bg-destructive ring-destructive/15'
                          : log.new_status === 'REVISED'
                            ? 'bg-yellow-deep ring-yellow-bright/30'
                            : 'bg-yellow-bright ring-yellow-muted';

                return (
                    <div key={log.id} className="relative space-y-1">
                        <span
                            className={cn(
                                'absolute top-1.5 -left-[22px] size-2.5 rounded-full ring-4',
                                dotColor
                            )}
                        />
                        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                            <span>{AUDIT_ACTION_LABELS[log.action] ?? log.action}</span>
                            <span className="text-muted-foreground">&rarr;</span>
                            <span>{reportStatusLabel(log.new_status)}</span>
                            <span className="font-normal text-muted-foreground">
                                ({log.actor_name})
                            </span>
                        </div>
                        <div className="font-mono text-[11px] text-muted-foreground">
                            {log.created_at}
                            {log.ip_address ? ` • IP ${log.ip_address}` : ''}
                        </div>
                        {log.notes && (
                            <p className="text-xs text-foreground/85 leading-relaxed">{log.notes}</p>
                        )}
                        {log.previous_version && (
                            <Collapsible className="rounded-md border border-border p-2 text-xs">
                                <CollapsibleTrigger asChild><Button variant="ghost" size="sm">Data Sebelum Perbaikan</Button></CollapsibleTrigger><CollapsibleContent>
                                <div className="mt-2 space-y-1 text-muted-foreground">
                                    <p>{log.previous_version.student_name} / {log.previous_version.student_identifier}</p>
                                    <p>{log.previous_version.student_contact}</p>
                                    <p>{log.previous_version.payment_date} / {log.previous_version.reference_number}</p>
                                    {log.previous_version.items.map((item, index) => <p key={index}>
                                        {item.payment_type}: {formatCurrency(item.amount)} {item.notes ? `(${item.notes})` : ''}
                                    </p>)}
                                    <p className="font-medium text-foreground">Total: {formatCurrency(log.previous_version.total_amount)}</p>
                                    <a href={log.previous_version.slip_url} target="_blank" rel="noopener noreferrer" className="inline-block pt-1 text-foreground underline underline-offset-4">Buka bukti sebelum revisi</a>
                                </div>
                            </CollapsibleContent></Collapsible>
                        )}
                    </div>
                );
            })}
        </div>
    );
}
