import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { id as locale } from 'date-fns/locale';
import { CalendarIcon } from 'lucide-react';
import { Button } from './button';
import { Calendar } from './calendar';
import { Popover, PopoverContent, PopoverTrigger } from './popover';
import { useFieldAttributes } from './field-context';
import { cn } from '@/shared/lib/cn';
interface DatePickerProps {
    value: string;
    onChange: (value: string) => void;
    id?: string;
    min?: string;
    max?: string;
    disabled?: boolean;
    required?: boolean;
    title?: string;
    className?: string;
}
export function DatePicker({ value, onChange, min, max, disabled, required, title = 'Pilih tanggal', className, ...props }: DatePickerProps) {
    const [open, setOpen] = useState(false);
    const field = useFieldAttributes();
    const selected = value ? parseISO(value) : undefined;
    return <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild><Button {...field} {...props} type="button" variant="outline" disabled={disabled} aria-required={required || field['aria-required']} aria-label={field.id || props.id ? undefined : title} className={cn('w-full min-w-0 justify-start border-input font-normal', !value && 'text-muted-foreground', className)}><CalendarIcon /><span className="truncate">{selected ? format(selected, 'dd MMM yyyy', { locale }) : title}</span></Button></PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
            <Calendar mode="single" selected={selected} defaultMonth={selected} startMonth={min ? parseISO(min) : undefined} endMonth={max ? parseISO(max) : undefined} autoFocus disabled={[...(min ? [{ before: parseISO(min) }] : []), ...(max ? [{ after: parseISO(max) }] : [])]} onSelect={date => { if (date) { onChange(format(date, 'yyyy-MM-dd')); setOpen(false); } }} />
            {!(required || field['aria-required']) && value && <div className="border-t p-2"><Button type="button" variant="ghost" size="sm" className="w-full" onClick={() => { onChange(''); setOpen(false); }}>Hapus tanggal</Button></div>}
        </PopoverContent>
    </Popover>;
}
