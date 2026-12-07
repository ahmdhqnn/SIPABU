import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Button } from '@/shared/ui/button';
import type { SharedPageProps } from '@/shared/types/domain';

interface TurnstileApi {
    render: (container: HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        'expired-callback': () => void;
        'error-callback': () => void;
    }) => string;
    remove: (id: string) => void;
}

declare global {
    interface Window { turnstile?: TurnstileApi }
}

let scriptPromise: Promise<void> | undefined;

function loadTurnstile(): Promise<void> {
    if (window.turnstile) return Promise.resolve();
    scriptPromise ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        const timeout = window.setTimeout(() => reject(new Error('timeout')), 15000);
        script.onload = () => { window.clearTimeout(timeout); resolve(); };
        script.onerror = () => { window.clearTimeout(timeout); reject(new Error('network')); };
        document.head.appendChild(script);
    });
    return scriptPromise;
}

export function TurnstileChallenge({ onToken, resetKey }: {
    onToken: (token: string) => void;
    resetKey: number;
}) {
    const { turnstileSiteKey, turnstileLocalBypass } = usePage<SharedPageProps>().props;
    const container = useRef<HTMLDivElement>(null);
    const callback = useRef(onToken);
    callback.current = onToken;
    const [error, setError] = useState(false);
    const [localVerified, setLocalVerified] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let widgetId: string | undefined;
        setError(false);
        setLocalVerified(false);
        callback.current('');
        if (!turnstileLocalBypass && turnstileSiteKey) {
            loadTurnstile().then(() => {
                if (cancelled || !container.current || !window.turnstile) return;
                widgetId = window.turnstile.render(container.current, {
                    sitekey: turnstileSiteKey,
                    callback: (token) => { setError(false); callback.current(token); },
                    'expired-callback': () => callback.current(''),
                    'error-callback': () => { setError(true); callback.current(''); },
                });
            }).catch(() => { if (!cancelled) setError(true); });
        }
        return () => {
            cancelled = true;
            if (widgetId) window.turnstile?.remove(widgetId);
        };
    }, [turnstileSiteKey, turnstileLocalBypass, resetKey]);

    if (turnstileLocalBypass) {
        return <div className="space-y-2 rounded-md border border-border p-3 text-xs">
            <p className="text-muted-foreground">Mode pengembangan lokal. CAPTCHA produksi belum diaktifkan.</p>
            <Button type="button" variant="outline" size="sm" disabled={localVerified} onClick={() => {
                setLocalVerified(true);
                onToken('local-development');
            }}>{localVerified ? 'Pengujian lokal dikonfirmasi' : 'Konfirmasi pengujian lokal'}</Button>
        </div>;
    }

    return <div className="space-y-2">
        <div ref={container} />
        {(!turnstileSiteKey || error) && <p role="alert" className="text-xs text-destructive">
            Verifikasi keamanan belum tersedia. Muat ulang halaman atau hubungi Bagian Keuangan jika tetap gagal.
        </p>}
    </div>;
}
