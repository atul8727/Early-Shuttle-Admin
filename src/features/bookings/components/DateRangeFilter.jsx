import { endOfDay, format, startOfDay } from 'date-fns';
import { Calendar, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { cn } from '@/lib/utils';

function parseLocalDate(dateString) {
  if (!dateString) return null;
  const [year, month, day] = String(dateString).split('-').map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day);
}

export function buildBookingsDateQuery(startDate, endDate) {
  const start = parseLocalDate(startDate || endDate);
  const end = parseLocalDate(endDate || startDate);
  if (!start || !end) return {};
  return {
    start_date: startOfDay(start).toISOString(),
    end_date: endOfDay(end).toISOString(),
  };
}

export function buildPaymentsDateQuery(startDate, endDate) {
  if (!startDate || !endDate) return {};
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (!start || !end) return {};
  return {
    start_date: start.toISOString(),
    end_date: end.toISOString(),
  };
}

function formatRangeButtonLabel(startDate, endDate) {
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate);
  if (start && end) {
    return `${format(start, 'dd MMM yyyy')} – ${format(end, 'dd MMM yyyy')}`;
  }
  if (start) return format(start, 'dd MMM yyyy');
  if (end) return format(end, 'dd MMM yyyy');
  return 'Select date range';
}

export function DateRangeFilter({
  startDate = '',
  endDate = '',
  onChange,
  requireBoth = false,
  className,
}) {
  const [open, setOpen] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [draftEnd, setDraftEnd] = useState(endDate);

  const hasActiveRange = requireBoth
    ? Boolean(startDate && endDate)
    : Boolean(startDate || endDate);

  const handleOpenChange = (nextOpen) => {
    if (nextOpen) {
      setDraftStart(startDate);
      setDraftEnd(endDate);
    }
    setOpen(nextOpen);
  };

  const canApply = requireBoth
    ? (!draftStart && !draftEnd) || Boolean(draftStart && draftEnd)
    : true;

  const handleApply = () => {
    if (!canApply) return;
    onChange({ startDate: draftStart, endDate: draftEnd });
    setOpen(false);
  };

  const handleClear = () => {
    setDraftStart('');
    setDraftEnd('');
    onChange({ startDate: '', endDate: '' });
    setOpen(false);
  };

  return (
    <div className={cn('inline-flex items-center gap-1.5', className)}>
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="outline"
            className={cn(hasActiveRange && 'border-primary bg-primary-soft/50 text-foreground')}
          >
            <Calendar className="text-primary" />
            <span>{formatRangeButtonLabel(startDate, endDate)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 space-y-4">
          <div>
            <h4 className="font-display text-sm font-semibold text-foreground">Filter by date</h4>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {requireBoth
                ? 'Choose both start and end dates to filter payment records.'
                : 'Select a single day or a date range for bookings.'}
            </p>
          </div>

          <div className="space-y-3">
            <div className="space-y-1">
              <label
                htmlFor="range-start-date"
                className="block text-xs font-semibold text-muted-foreground"
              >
                Start Date
              </label>
              <Input
                id="range-start-date"
                type="date"
                value={draftStart}
                max={draftEnd || undefined}
                onChange={(event) => setDraftStart(event.target.value)}
              />
            </div>

            <div className="space-y-1">
              <label
                htmlFor="range-end-date"
                className="block text-xs font-semibold text-muted-foreground"
              >
                End Date
              </label>
              <Input
                id="range-end-date"
                type="date"
                value={draftEnd}
                min={draftStart || undefined}
                onChange={(event) => setDraftEnd(event.target.value)}
              />
            </div>

            {requireBoth && !canApply ? (
              <p className="text-xs font-medium text-warning">
                Select both start and end dates.
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Button type="button" variant="ghost" size="sm" onClick={handleClear}>
              Clear
            </Button>
            <Button type="button" size="sm" disabled={!canApply} onClick={handleApply}>
              Apply
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {hasActiveRange ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Clear date range"
          onClick={handleClear}
          className="size-9"
        >
          <X className="size-4" />
        </Button>
      ) : null}
    </div>
  );
}
