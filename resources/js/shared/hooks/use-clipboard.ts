import { useCallback, useState } from 'react';

export function useClipboard(resetAfterMs = 1800) {
    const [copiedValue, setCopiedValue] = useState<string | null>(null);

    const copy = useCallback(
        async (text: string) => {
            if (!text) return false;
            try {
                await navigator.clipboard.writeText(text);
                setCopiedValue(text);
                window.setTimeout(() => {
                    setCopiedValue((current) => (current === text ? null : current));
                }, resetAfterMs);
                return true;
            } catch {
                return false;
            }
        },
        [resetAfterMs]
    );

    return { copiedValue, isCopied: Boolean(copiedValue), copy };
}
