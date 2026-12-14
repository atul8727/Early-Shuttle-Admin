import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Calendar as CalendarIcon, RefreshCw, Users, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Spinner } from '@/components/feedback/Spinner';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Calendar } from '@/components/ui/Calendar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { useScheduleBookingCalendar } from '@/hooks/scheduleMaster/useScheduleBookingCalendar';
import { getErrorMessage } from '@/services/api/apiError';
import {
  formatLocalDateKey,
  formatScheduleDate,
  parseScheduleDate,
} from '@/services/scheduleMaster/scheduleMaster.mapper';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';
import { selectCurrentUser } from '@/store/auth/authSelectors';
import {
  buildCapacityPayload,
  capacitySchema,
} from '@/utils/scheduleMaster/scheduleMaster.schemas';

export function CapacityEditDialog({ open, onOpenChange, scheduleId, subtitle, stat, onSuccess }) {
  const currentUser = useSelector(selectCurrentUser);
  const defaultChangedBy = currentUser?.name ?? '';

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarMonth, setCalendarMonth] = useState(() => parseScheduleDate(stat?.date) ?? new Date());
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const calendar = useScheduleBookingCalendar(scheduleId, calendarMonth, open && calendarOpen);

  const form = useForm({
    resolver: zodResolver(capacitySchema),
    defaultValues: {
      dates: stat?.date ? [stat.date] : [],
      total_seating_capacity: stat?.totalSeatingCapacity ?? '',
      changed_by: defaultChangedBy,
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = form;

  useEffect(() => {
    if (!open) return;
    reset({
      dates: stat?.date ? [stat.date] : [],
      total_seating_capacity: stat?.totalSeatingCapacity ?? '',
      changed_by: defaultChangedBy,
    });
  }, [defaultChangedBy, open, reset, stat?.date, stat?.totalSeatingCapacity]);

  const watchedDates = useWatch({ control, name: 'dates' });
  const watchedCapacity = useWatch({ control, name: 'total_seating_capacity' });

  const sortedDates = useMemo(() => {
    const list = Array.isArray(watchedDates) ? watchedDates : [];
    return Array.from(new Set(list.filter(Boolean))).sort();
  }, [watchedDates]);

  const selectedDateObjects = useMemo(
    () => sortedDates.map(parseScheduleDate).filter(Boolean),
    [sortedDates],
  );

  const parsedCapacity = Number(watchedCapacity);
  const showLowerCapacityWarning =
    watchedCapacity !== '' &&
    watchedCapacity !== null &&
    watchedCapacity !== undefined &&
    Number.isFinite(parsedCapacity) &&
    parsedCapacity >= 1 &&
    stat?.totalBookings !== undefined &&
    stat?.totalBookings !== null &&
    parsedCapacity < stat.totalBookings;

  const handleDatesSelect = (nextSelected) => {
    const formatted = Array.from(
      new Set((nextSelected ?? []).map(formatLocalDateKey).filter(Boolean)),
    ).sort();
    setValue('dates', formatted, { shouldValidate: true });
  };

  const removeDate = (dateToRemove) => {
    const next = sortedDates.filter((item) => item !== dateToRemove);
    setValue('dates', next, { shouldValidate: true });
  };

  const onSubmit = async (values) => {
    if (!scheduleId || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = buildCapacityPayload(values);
      const response = await scheduleMasterService.updateSeatCapacity(scheduleId, payload);
      toast.success(response?.message || 'Seating capacity updated.');
      onOpenChange?.(false);
      onSuccess?.();
    } catch (error) {
      const message = getErrorMessage(error);
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (submitting) return;
    if (!nextOpen) {
      setCalendarOpen(false);
      setSubmitError('');
    }
    onOpenChange?.(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-lg gap-5 p-6"
        hideClose={submitting}
        onEscapeKeyDown={(event) => {
          if (submitting) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (submitting) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit Seating Capacity</DialogTitle>
          {subtitle ? <DialogDescription>{subtitle}</DialogDescription> : null}
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {submitError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{submitError}</span>
            </p>
          ) : null}

          <FormField label="Dates" required error={errors.dates?.message}>
            <div className="space-y-2.5">
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={submitting}
                    className="w-full justify-start font-normal"
                  >
                    <CalendarIcon className="text-primary-text" />
                    <span>
                      {sortedDates.length > 0
                        ? `${sortedDates.length} date${sortedDates.length === 1 ? '' : 's'} selected`
                        : 'Select dates'}
                    </span>
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto space-y-2 p-3">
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
                    mode="multiple"
                    selected={selectedDateObjects}
                    onSelect={handleDatesSelect}
                    month={calendarMonth}
                    onMonthChange={setCalendarMonth}
                    bookedDates={calendar.dates}
                  />
                </PopoverContent>
              </Popover>

              {sortedDates.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {sortedDates.map((dateStr) => (
                    <span
                      key={dateStr}
                      className="inline-flex items-center gap-1.5 rounded-md border border-primary/30 bg-primary-soft px-2.5 py-1 text-xs font-medium text-foreground"
                    >
                      <span>{formatScheduleDate(dateStr)}</span>
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => removeDate(dateStr)}
                        aria-label={`Remove ${formatScheduleDate(dateStr)}`}
                        className="rounded p-0.5 text-muted-foreground transition-colors hover:bg-primary/20 hover:text-foreground disabled:pointer-events-none"
                      >
                        <X className="size-3" />
                      </button>
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </FormField>

          <FormField
            label="Total seating capacity"
            required
            error={errors.total_seating_capacity?.message}
          >
            <Input
              icon={Users}
              type="number"
              min="1"
              step="1"
              placeholder="Enter seating capacity"
              disabled={submitting}
              {...register('total_seating_capacity')}
            />
          </FormField>

          {stat ? (
            <div className="-mt-2 space-y-1">
              <p className="text-xs text-muted-foreground">
                Current: {stat.totalSeatingCapacity} seats · {stat.totalBookings} bookings
              </p>
              {showLowerCapacityWarning ? (
                <p className="text-xs font-medium text-warning">
                  Capacity is lower than current bookings.
                </p>
              ) : null}
            </div>
          ) : null}

          <FormField label="Changed by" required error={errors.changed_by?.message}>
            <Input
              placeholder="Enter admin name"
              disabled={submitting}
              {...register('changed_by')}
            />
          </FormField>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={submitting}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={submitting} disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Capacity'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
