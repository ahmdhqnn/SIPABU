import { useCallback, useState } from 'react';
import { toast } from 'sonner';

async function writeClipboard(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        // Clipboard API can be denied (permissions, embedded webviews). Fall back to a hidden textarea.
        const area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        try {
            return document.execCommand('copy');
        } catch {
            return false;
        } finally {
            area.remove();
        }
    }
}

export function useClipboard(resetAfterMs = 1800) {
    const [copiedValue, setCopiedValue] = useState<string | null>(null);

    const copy = useCallback(
        async (text: string) => {
            if (!text) return false;
            if (!(await writeClipboard(text))) {
                toast.error('Gagal menyalin. Salin kode secara manual.');
                return false;
            }
            setCopiedValue(text);
            window.setTimeout(() => {
                setCopiedValue((current) => (current === text ? null : current));
            }, resetAfterMs);
            return true;
        },
        [resetAfterMs]
    );

    return { copiedValue, isCopied: Boolean(copiedValue), copy };
}
