import { useEffect, useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import { cn } from '@/shared/lib/cn';

interface LoadingScreenProps {
    fullScreen?: boolean;
    label?: string;
    sublabel?: string;
    progress?: number;
    className?: string;
}

export function LoadingScreen({
    fullScreen = false,
    label = 'Memuat layanan SIPABU...',
    sublabel,
    progress,
    className,
}: LoadingScreenProps) {
    const isDeterminate = typeof progress === 'number' && !Number.isNaN(progress);
    const clampedProgress = isDeterminate ? Math.min(100, Math.max(0, progress)) : 0;

    return (
        <div
            role="status"
            aria-live="polite"
            className={cn(
                'relative isolate flex flex-col items-center justify-center gap-4 text-center',
                fullScreen ? 'min-h-screen w-full bg-background px-6' : 'w-full px-4 py-10',
                className
            )}
        >
            {fullScreen && (
                <div
                    aria-hidden="true"
                    className="ambient-yellow-orb pointer-events-none absolute left-1/2 top-1/2 -z-10 size-72 -translate-x-1/2 -translate-y-1/2"
                />
            )}

            <img
                src="/assets/logo/unsap_logo.png"
                alt="Logo Universitas Sebelas April"
                className={cn('object-contain', fullScreen ? 'size-11' : 'size-9')}
            />

            <div className="h-[2px] w-40 overflow-hidden rounded-full bg-border">
                {isDeterminate ? (
                    <div
                        className="h-full rounded-full bg-yellow-deep transition-[width] duration-200 ease-out"
                        style={{ width: `${clampedProgress}%` }}
                    />
                ) : (
                    <div className="animate-sipabu-progress h-full w-2/5 rounded-full bg-yellow-deep" />
                )}
            </div>

            {(label || sublabel) && (
                <div className="space-y-1">
                    {label && (
                        <div className="text-xs font-medium text-foreground">{label}</div>
                    )}
                    {sublabel && (
                        <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                            {sublabel}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export function NavigationProgress() {
    const [active, setActive] = useState(false);
    const [progress, setProgress] = useState(0);
    const [showOverlay, setShowOverlay] = useState(false);

    const trickleRef = useRef<number | null>(null);
    const overlayDelayRef = useRef<number | null>(null);
    const hideDelayRef = useRef<number | null>(null);

    useEffect(() => {
        const clearTimers = () => {
            if (trickleRef.current) {
                window.clearInterval(trickleRef.current);
                trickleRef.current = null;
            }
            if (overlayDelayRef.current) {
                window.clearTimeout(overlayDelayRef.current);
                overlayDelayRef.current = null;
            }
            if (hideDelayRef.current) {
                window.clearTimeout(hideDelayRef.current);
                hideDelayRef.current = null;
            }
        };

        const handleStart = () => {
            clearTimers();
            setActive(true);
            setProgress(18);
            setShowOverlay(false);

            trickleRef.current = window.setInterval(() => {
                setProgress((prev) => (prev < 86 ? prev + Math.max(2, (88 - prev) * 0.14) : prev));
            }, 180);

            overlayDelayRef.current = window.setTimeout(() => {
                setShowOverlay(true);
            }, 450);
        };

        const handleProgress = (event: { detail?: { progress?: { percentage?: number } | null } }) => {
            const pct = event.detail?.progress?.percentage;
            if (typeof pct === 'number') {
                setProgress((prev) => Math.max(prev, Math.min(92, pct)));
            }
        };

        const handleFinish = () => {
            clearTimers();
            setProgress(100);
            setShowOverlay(false);
            hideDelayRef.current = window.setTimeout(() => {
                setActive(false);
                setProgress(0);
            }, 220);
        };

        const offStart = router.on('start', handleStart);
        const offProgress = router.on('progress', handleProgress);
        const offFinish = router.on('finish', handleFinish);

        return () => {
            clearTimers();
            offStart();
            offProgress();
            offFinish();
        };
    }, []);

    if (!active && !showOverlay) return null;

    return (
        <>
            {/* Top 2px UNSAP Yellow Progress Rail */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent"
            >
                <div
                    className="h-full bg-yellow-deep transition-[width,opacity] duration-200 ease-out"
                    style={{
                        width: `${progress}%`,
                        opacity: active ? 1 : 0,
                    }}
                />
            </div>

            {/* Delayed Soft Overlay for Slow Network Navigations (> 450ms) */}
            {showOverlay && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 backdrop-blur-xs animate-in fade-in-0 duration-150">
                    <div className="rounded-md border border-border bg-card px-8 py-6">
                        <LoadingScreen
                            label="Memuat halaman..."
                            sublabel="SIPABU UNSAP"
                            progress={progress}
                            className="py-0"
                        />
                    </div>
                </div>
            )}
        </>
    );
}
