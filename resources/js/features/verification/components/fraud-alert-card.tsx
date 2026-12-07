import { AlertOctagon, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/alert';
import { Button } from '@/shared/ui/button';
import type { FraudFlagDto } from '@/shared/types/domain';

interface FraudAlertCardProps {
    fraudFlags: FraudFlagDto[];
    onOpenMatchedTicket: (reportId: number) => void;
}

export function FraudAlertCard({
    fraudFlags,
    onOpenMatchedTicket,
}: FraudAlertCardProps) {
    if (!fraudFlags || fraudFlags.length === 0) {
        return (
            <Alert variant="success" className="py-2.5">
                <ShieldCheck className="size-4" />
                <AlertTitle className="text-xs font-semibold">
                    Anti-Fraud 3 Lapis Aman
                </AlertTitle>
                <AlertDescription className="text-xs">
                    Hash berkas SHA-256, Nomor Referensi Bank BJB, dan pos item pembayaran unik.
                </AlertDescription>
            </Alert>
        );
    }

    return (
        <Alert variant="destructive" className="space-y-2">
            <AlertOctagon className="size-4" />
            <AlertTitle className="text-xs font-bold uppercase tracking-wider">
                Peringatan Anti-Fraud ({fraudFlags.length} Lapis Terdeteksi)
            </AlertTitle>
            <AlertDescription className="w-full space-y-2.5 pt-1">
                {fraudFlags.map((flag) => (
                    <div
                        key={flag.code}
                        className="rounded-lg border border-destructive/25 bg-background/80 p-3 text-xs text-foreground"
                    >
                        <div className="font-semibold text-destructive">{flag.title}</div>
                        <p className="mt-0.5 text-muted-foreground leading-relaxed">
                            {flag.detail}
                        </p>
                        {flag.matches.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-1.5">
                                {flag.matches.map((match) => (
                                    <Button
                                        key={`${flag.code}-${match.id}`}
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        className="h-7 px-2.5 text-[11px]"
                                        onClick={() => onOpenMatchedTicket(match.id)}
                                    >
                                        <span className="font-mono">{match.code}</span>
                                        <span className="text-muted-foreground">
                                            ({match.status})
                                        </span>
                                        <ArrowUpRight className="size-3" />
                                    </Button>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </AlertDescription>
        </Alert>
    );
}
