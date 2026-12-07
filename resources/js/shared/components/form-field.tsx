import { FieldContext } from '@/shared/ui/field-context';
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
    const generatedId = React.useId();
    const id = htmlFor ?? generatedId;
    const messageId = `${id}-message`;
    return (
        <div className={cn('flex min-w-0 flex-col gap-2', className)}>
            <Label htmlFor={id} className="text-sm font-medium">
                <span>{label}</span>
                {required && <span className="text-destructive">*</span>}
            </Label>
            <FieldContext.Provider value={{ id, 'aria-describedby': error || description ? messageId : undefined, 'aria-invalid': Boolean(error), 'aria-required': required || undefined }}>
                {children}
            </FieldContext.Provider>
            {description && !error && (
                <p id={messageId} className="text-xs text-muted-foreground leading-relaxed">{description}</p>
            )}
            {error && <p id={messageId} role="alert" className="text-xs font-medium text-destructive">{error}</p>}
        </div>
    );
}
