import { Badge } from '@/shared/ui/badge';
import { STATUS_CONFIG } from '@/shared/constants/domain';
import { cn } from '@/shared/lib/cn';
import type { ReportStatus } from '@/shared/types/domain';

interface StatusBadgeProps {
    status: ReportStatus;
    revisionCount?: number;
    compact?: boolean;
    className?: string;
}

export function StatusBadge({
    status,
    revisionCount,
    compact = false,
    className,
}: StatusBadgeProps) {
    const config = STATUS_CONFIG[status] ?? STATUS_CONFIG.PENDING;
    const text =
        status === 'REVISED' && revisionCount
            ? `Revisi ke-${revisionCount}`
            : compact
              ? config.shortLabel
              : config.label;

    return (
        <Badge
            variant="outline"
            className={cn('gap-1.5 px-2.5 py-0.5 font-medium', config.badgeClass, className)}
        >
            <span className={cn('size-1.5 rounded-full', config.dotClass)} />
            <span>{text}</span>
        </Badge>
    );
}
