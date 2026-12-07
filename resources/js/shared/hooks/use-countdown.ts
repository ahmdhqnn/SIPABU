import { useEffect, useState } from 'react';

export function useCountdown(expiresAtMs: number | null | undefined): {
    formatted: string;
    secondsRemaining: number;
    isExpired: boolean;
} {
    const [nowMs, setNowMs] = useState(() => Date.now());

    useEffect(() => {
        if (!expiresAtMs) return;
        const handle = window.setInterval(() => {
            setNowMs(Date.now());
        }, 1000);
        return () => window.clearInterval(handle);
    }, [expiresAtMs]);

    if (!expiresAtMs) {
        return { formatted: '00:00', secondsRemaining: 0, isExpired: true };
    }

    const secondsRemaining = Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000));
    const minutes = String(Math.floor(secondsRemaining / 60)).padStart(2, '0');
    const seconds = String(secondsRemaining % 60).padStart(2, '0');

    return {
        formatted: `${minutes}:${seconds}`,
        secondsRemaining,
        isExpired: secondsRemaining <= 0,
    };
}
