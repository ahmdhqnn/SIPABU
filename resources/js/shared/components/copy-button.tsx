import { Check, Copy } from 'lucide-react';
import { Button } from '@/shared/ui/button';
import { useClipboard } from '@/shared/hooks/use-clipboard';
import { cn } from '@/shared/lib/cn';

interface CopyButtonProps {
    value: string;
    label?: string;
    copiedLabel?: string;
    size?: 'sm' | 'default' | 'icon-sm';
    variant?: 'outline' | 'secondary' | 'ghost';
    className?: string;
}

export function CopyButton({
    value,
    label = 'Salin',
    copiedLabel = 'Tersalin',
    size = 'sm',
    variant = 'outline',
    className,
}: CopyButtonProps) {
    const { isCopied, copy } = useClipboard();

    return (
        <Button
            type="button"
            variant={variant}
            size={size}
            className={cn('gap-1.5', className)}
            onClick={() => copy(value)}
        >
            {isCopied ? <Check className="size-3.5 text-yellow-deep" /> : <Copy className="size-3.5" />}
            {size !== 'icon-sm' && <span>{isCopied ? copiedLabel : label}</span>}
        </Button>
    );
}
