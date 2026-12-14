import { format } from 'date-fns';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { DayPicker } from 'react-day-picker';
import { buttonVariants } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

function formatLocalDayKey(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  return format(date, 'yyyy-MM-dd');
}

function CalendarChevron({ orientation = 'left', className }) {
  if (orientation === 'right') return <ChevronRight className={cn('size-4', className)} />;
  if (orientation === 'up') return <ChevronUp className={cn('size-4', className)} />;
  if (orientation === 'down') return <ChevronDown className={cn('size-4', className)} />;
  return <ChevronLeft className={cn('size-4', className)} />;
}

/**
 * Themed calendar built on react-day-picker.
 * Supports `bookedDates` (Set of 'yyyy-MM-dd' strings) to show a booking indicator dot.
 */
export function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  bookedDates,
  modifiers,
  components,
  ...props
}) {
  const hasBookedDates = bookedDates instanceof Set && bookedDates.size > 0;

  const mergedModifiers = {
    ...(hasBookedDates
      ? {
          booked: (date) => bookedDates.has(formatLocalDayKey(date)),
        }
      : {}),
    ...modifiers,
  };

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn('p-1', className)}
      modifiers={mergedModifiers}
      classNames={{
        root: 'w-fit select-none',
        months: 'relative flex flex-col gap-4 sm:flex-row',
        month: 'flex w-full flex-col gap-3',
        month_caption: 'relative flex h-8 items-center justify-center px-8',
        caption_label: 'font-display text-sm font-semibold text-foreground',
        nav: 'absolute inset-x-0 top-0 flex h-8 items-center justify-between',
        button_previous: cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          'z-10 size-7 rounded-md border-border bg-card p-0 text-foreground hover:border-primary hover:bg-primary-soft',
        ),
        button_next: cn(
          buttonVariants({ variant: 'outline', size: 'icon' }),
          'z-10 size-7 rounded-md border-border bg-card p-0 text-foreground hover:border-primary hover:bg-primary-soft',
        ),
        month_grid: 'w-full border-collapse',
        weekdays: 'flex',
        weekday: 'w-9 text-center text-[0.75rem] font-medium text-muted-foreground',
        weeks: 'mt-1 flex flex-col gap-1',
        week: 'flex w-full',
        day: cn(
          'relative size-9 p-0 text-center text-sm focus-within:relative focus-within:z-20',
          props.mode === 'range'
            ? '[&:has(.rdp-range_middle)]:bg-primary-soft/60 [&:has(.rdp-range_start)]:rounded-l-md [&:has(.rdp-range_start)]:bg-primary-soft/60 [&:has(.rdp-range_end)]:rounded-r-md [&:has(.rdp-range_end)]:bg-primary-soft/60'
            : '',
        ),
        day_button: cn(
          'relative flex size-9 cursor-pointer flex-col items-center justify-center rounded-md text-sm font-medium text-foreground transition-colors hover:bg-primary-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-40',
        ),
        selected:
          '[&>button]:bg-primary [&>button]:text-primary-foreground [&>button]:hover:bg-primary-hover [&>button]:hover:text-primary-foreground',
        range_start:
          'rdp-range_start [&>button]:bg-primary [&>button]:text-primary-foreground',
        range_end:
          'rdp-range_end [&>button]:bg-primary [&>button]:text-primary-foreground',
        range_middle:
          'rdp-range_middle [&>button]:rounded-none [&>button]:bg-transparent [&>button]:text-foreground [&>button]:hover:bg-primary-soft',
        today:
          '[&:not([aria-selected=true])>button]:border [&:not([aria-selected=true])>button]:border-primary/50 [&:not([aria-selected=true])>button]:text-primary-text',
        outside: '[&>button]:text-muted-foreground/50',
        disabled: '[&>button]:opacity-40 [&>button]:cursor-not-allowed',
        hidden: 'invisible',
        ...classNames,
      }}
      components={{
        Chevron: CalendarChevron,
        DayButton: ({ day: _day, modifiers: dayModifiers, children, className: btnClass, ...btnProps }) => (
          <button type="button" className={btnClass} {...btnProps}>
            <span>{children}</span>
            {dayModifiers?.booked ? (
              <span
                aria-hidden="true"
                className={cn(
                  'mt-0.5 size-1 rounded-full',
                  dayModifiers.selected ? 'bg-primary-foreground' : 'bg-primary',
                )}
              />
            ) : null}
          </button>
        ),
        ...components,
      }}
      {...props}
    />
  );
}
