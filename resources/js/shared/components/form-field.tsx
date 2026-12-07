import * as React from 'react';
import { Label } from '@/shared/ui/label';
import { cn } from '@/shared/lib/cn';

interface FormFieldProps {
    label: string;
    htmlFor?: string;
    required?: boolean;
    description?: React.ReactNode;
    error?: string;
    children: React.ReactNode;
    className?: string;
}

export function FormField({
    label,
    htmlFor,
    required = false,
    description,
    error,
    children,
    className,
}: FormFieldProps) {
    return (
        <div className={cn('flex flex-col gap-2', className)}>
            <Label htmlFor={htmlFor} className="text-sm font-medium">
                <span>{label}</span>
                {required && <span className="text-destructive">*</span>}
            </Label>
            {children}
            {description && !error && (
                <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
            )}
            {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        </div>
    );
}
