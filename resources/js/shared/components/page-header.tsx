import * as React from 'react';
import { cn } from '@/shared/lib/cn';

interface PageHeaderProps {
    eyebrow?: string;
    title: string;
    description?: React.ReactNode;
    badge?: React.ReactNode;
    actions?: React.ReactNode;
    className?: string;
    centerOnMobile?: boolean;
}

export function PageHeader({
    eyebrow,
    title,
    description,
    badge,
    actions,
    className,
    centerOnMobile = false,
}: PageHeaderProps) {
    return (
        <div
            className={cn(
                'flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between',
                centerOnMobile && 'items-center text-center sm:items-start sm:text-left [&>div>div]:justify-center sm:[&>div>div]:justify-start',
                className
            )}
        >
            <div className="min-w-0 space-y-2">
                {eyebrow && (
                    <div className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        {eyebrow}
                    </div>
                )}
                <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">
                        {title}
                    </h1>
                    {badge}
                </div>
                {description && (
                    <p className="max-w-2xl text-sm text-muted-foreground leading-relaxed">
                        {description}
                    </p>
                )}
            </div>
            {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
        </div>
    );
}
