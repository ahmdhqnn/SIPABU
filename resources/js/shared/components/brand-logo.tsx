import { cn } from '@/shared/lib/cn';

interface BrandLogoProps {
    compact?: boolean;
    subtitle?: string;
    hideSubtitleOnMobile?: boolean;
    className?: string;
}

export function BrandLogo({
    compact = false,
    subtitle = 'Bagian Keuangan UNSAP',
    hideSubtitleOnMobile = false,
    className,
}: BrandLogoProps) {
    return (
        <div className={cn('flex items-center gap-2.5', className)}>
            <img
                src="/assets/logo/unsap_logo.png"
                alt="Logo Universitas Sebelas April"
                className="size-8 shrink-0 object-contain"
            />
            {!compact && (
                <div className="grid flex-1 text-left leading-tight">
                    <span className="truncate text-sm font-semibold tracking-tight text-foreground">
                        SIPABU
                    </span>
                    {subtitle && (
                        <span
                            className={cn(
                                'truncate text-[11px] text-muted-foreground',
                                hideSubtitleOnMobile && 'hidden sm:block'
                            )}
                        >
                            {subtitle}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
}
