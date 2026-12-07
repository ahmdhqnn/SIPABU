import { DayPicker } from 'react-day-picker';
import { id } from 'react-day-picker/locale';
import type { ComponentProps } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buttonVariants } from './button';
import { cn } from '@/shared/lib/cn';
export function Calendar({ className, classNames, showOutsideDays = true, ...props }: ComponentProps<typeof DayPicker>) {
    return <DayPicker locale={id} showOutsideDays={showOutsideDays} className={cn('p-3', className)} classNames={{
        months: 'relative flex flex-col gap-4', month: 'space-y-4',
        month_caption: 'flex h-9 items-center justify-center px-9', caption_label: 'text-sm font-medium',
        nav: 'absolute inset-x-0 top-0 flex justify-between',
        button_previous: cn(buttonVariants({ variant: 'outline', size: 'icon-sm' }), 'size-8'),
        button_next: cn(buttonVariants({ variant: 'outline', size: 'icon-sm' }), 'size-8'),
        month_grid: 'w-full border-collapse', weekdays: 'flex', weekday: 'w-9 text-center text-xs font-normal text-muted-foreground',
        week: 'mt-1 flex', day: 'relative size-9 p-0 text-center text-sm',
        day_button: cn(buttonVariants({ variant: 'ghost' }), 'size-9 p-0 font-normal aria-selected:bg-primary aria-selected:text-primary-foreground'),
        selected: '[&>button]:bg-primary [&>button]:text-primary-foreground', today: '[&>button]:bg-accent [&>button]:text-accent-foreground',
        outside: 'text-muted-foreground opacity-50', disabled: 'text-muted-foreground opacity-40', hidden: 'invisible',
        ...classNames,
    }} components={{ Chevron: ({ orientation }) => orientation === 'left' ? <ChevronLeft className="size-4" /> : <ChevronRight className="size-4" /> }} {...props} />;
}
