import { Calendar as CalendarIcon, RefreshCw, X } from 'lucide-react';
import { useState } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { useScheduleBookingCalendar } from '@/hooks/scheduleMaster/useScheduleBookingCalendar';
import {
  formatLocalDateKey,
  formatScheduleDate,
  parseScheduleDate,
} from '@/services/scheduleMaster/scheduleMaster.mapper';

function DateFieldPopover({
  scheduleId,
  label,
  placeholder,
  value = '',
  minDate,
  onSelectDate,
  onClearDate,
  canClear = true,
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => parseScheduleDate(value) ?? minDate ?? new Date());
  const calendar = useScheduleBookingCalendar(scheduleId, month, open);

  const selectedDate = parseScheduleDate(value) ?? undefined;
  const buttonText = value ? `${label}: ${formatScheduleDate(value)}` : placeholder;

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setMonth(parseScheduleDate(value) ?? minDate ?? new Date());
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline">
          <CalendarIcon className="text-primary-text" />
          <span>{buttonText}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto space-y-3 p-3.5">
        {calendar.loading ? (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Spinner className="size-3.5" />
            <span>Loading booking dates...</span>
          </div>
        ) : calendar.error ? (
          <div className="flex items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-2.5 py-1.5 text-xs text-destructive">
            <span className="truncate">{calendar.error}</span>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={calendar.retry}
              className="h-6 px-2 text-xs"
            >
              <RefreshCw className="size-3" />
              Retry
            </Button>
          </div>
        ) : null}

        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(picked) => {
            if (!picked) return;
            const formatted = formatLocalDateKey(picked);
            if (!formatted) return;
            onSelectDate?.(formatted);
            setOpen(false);
          }}
          month={month}
          onMonthChange={setMonth}
          bookedDates={calendar.dates}
          disabled={minDate ? { before: minDate } : undefined}
        />

        <div className="flex items-center justify-between gap-3 border-t border-border pt-2.5">
          <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Dates with bookings
          </span>
          {canClear && value ? (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onClearDate?.();
                setOpen(false);
              }}
            >
              Clear
            </Button>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function BookingDateRangePicker({
  scheduleId,
  fromDate = '',
  toDate = '',
  onApply,
  onClear,
  showChipClear = true,
}) {
  const minToDate = parseScheduleDate(fromDate) ?? undefined;

  const handleSelectFrom = (nextFrom) => {
    const nextTo = toDate && nextFrom > toDate ? '' : toDate;
    onApply?.({ from: nextFrom, to: nextTo });
  };

  const handleSelectTo = (nextTo) => {
    const nextFrom = fromDate && nextTo < fromDate ? nextTo : fromDate;
    onApply?.({ from: nextFrom, to: nextTo });
  };

  const handleClearFrom = () => {
    if (!toDate) {
      onClear?.();
      return;
    }
    onApply?.({ from: '', to: toDate });
  };

  const handleClearTo = () => {
    if (!fromDate) {
      onClear?.();
      return;
    }
    onApply?.({ from: fromDate, to: '' });
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <DateFieldPopover
        scheduleId={scheduleId}
        label="From"
        placeholder="From date"
        value={fromDate}
        onSelectDate={handleSelectFrom}
        onClearDate={handleClearFrom}
        canClear={showChipClear}
      />

      <DateFieldPopover
        scheduleId={scheduleId}
        label="To"
        placeholder="To date"
        value={toDate}
        minDate={minToDate}
        onSelectDate={handleSelectTo}
        onClearDate={handleClearTo}
        canClear={showChipClear}
      />

      {(fromDate || toDate) && showChipClear ? (
        <Button type="button" variant="ghost" size="sm" onClick={onClear}>
          <X />
          Clear dates
        </Button>
      ) : null}
    </div>
  );
}
