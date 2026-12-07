import * as React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/shared/lib/cn';

interface StatCardProps {
    indexLabel?: string;
    title: string;
    value: React.ReactNode;
    description?: React.ReactNode;
    icon: LucideIcon;
    trendTone?: 'default' | 'primary' | 'warning' | 'success';
    className?: string;
}

const iconToneClasses: Record<NonNullable<StatCardProps['trendTone']>, string> = {
    default: 'text-muted-foreground',
    primary: 'text-foreground',
    warning: 'text-yellow-deep',
    success: 'text-foreground',
};

export function StatCard({
    indexLabel,
    title,
    value,
    description,
    icon: Icon,
    trendTone = 'default',
    className,
}: StatCardProps) {
    return (
        <div className={cn('flex flex-col justify-between gap-3 px-5 py-5', className)}>
            <div className="flex items-center justify-between gap-2">
                <div className="font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                    {indexLabel ? `${indexLabel} / ` : ''}
                    {title}
                </div>
                <Icon className={cn('size-4 shrink-0', iconToneClasses[trendTone])} />
            </div>
            <div className="space-y-1">
                <div className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                    {value}
                </div>
                {description && (
                    <p className="text-xs text-muted-foreground">{description}</p>
                )}
            </div>
        </div>
    );
}
