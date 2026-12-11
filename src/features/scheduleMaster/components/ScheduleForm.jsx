import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import {
  ArrowLeftRight,
  Bus,
  Calendar,
  CalendarDays,
  IndianRupee,
  MapPin,
  User,
  UserCheck,
} from 'lucide-react';
import { useCallback, useMemo } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { SearchableSelect } from '@/components/forms/SearchableSelect';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { TimeInput } from '@/components/ui/TimeInput';
import {
  SCHEDULE_DAYS,
  SCHEDULE_DAY_LABELS,
  SCHEDULE_TYPE_OPTIONS,
} from '@/config/scheduleMaster/scheduleMaster.config';
import { cn } from '@/lib/utils';
import {
  normalizeDriverList,
  normalizeVehicleList,
} from '@/services/vehicleDriver/vehicleDriver.mapper';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';
import {
  buildCreateSchedulePayload,
  buildEditSchedulePayload,
  createScheduleSchema,
  editScheduleSchema,
  toTimeInput,
} from '@/utils/scheduleMaster/scheduleMaster.schemas';

function buildInitialStopTimings(routeStops, schedule) {
  const stopNameById = new Map(routeStops.map((stop) => [stop.id, stop.name]));

  if (Array.isArray(schedule?.stopTimings) && schedule.stopTimings.length > 0) {
    return schedule.stopTimings.map((item) => {
      const stopId = item.stopId || item.stop?.id || '';
      return {
        stop_id: stopId,
        stop_name: item.stop?.name || stopNameById.get(stopId) || 'Stop',
        estimated_arrival_time: toTimeInput(item.estimatedArrivalTime),
      };
    });
  }

  const ordered =
    schedule?.scheduleType === 'REVERSE' ? [...routeStops].reverse() : [...routeStops];
  return ordered.map((stop) => ({
    stop_id: stop.id,
    stop_name: stop.name || 'Stop',
    estimated_arrival_time: '',
  }));
}

function mergeOptionsWithCurrent(items, currentItem, mapOption) {
  const options = items.map(mapOption);
  if (currentItem?.id && !options.some((item) => item.value === currentItem.id)) {
    options.unshift(mapOption(currentItem));
  }
  return options;
}

function mapDriverOption(driver) {
  return {
    value: driver.id,
    label: driver.fullName
      ? `${driver.fullName}${driver.phoneNumber ? ` (${driver.phoneNumber})` : ''}`
      : 'Unnamed Driver',
    subtitle: driver.licenseNumber ? `License: ${driver.licenseNumber}` : undefined,
  };
}

function mapVehicleOption(vehicle) {
  const seats =
    vehicle.seatingCapacity !== null && vehicle.seatingCapacity !== undefined
      ? ` (${vehicle.seatingCapacity} seats)`
      : '';
  return {
    value: vehicle.id,
    label: vehicle.vehicleNumber
      ? `${vehicle.vehicleNumber}${vehicle.vehicleModel ? ` · ${vehicle.vehicleModel}` : ''}${seats}`
      : 'Unnamed Vehicle',
  };
}

const SEARCH_PAGE_SIZE = 20;

export function ScheduleForm({
  mode = 'create',
  route,
  schedule,
  drivers = [],
  vehicles = [],
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const editing = mode === 'edit';
  const todayIso = format(new Date(), 'yyyy-MM-dd');
  const routeStops = useMemo(() => route?.stops ?? [], [route?.stops]);

  const driverOptions = useMemo(
    () => mergeOptionsWithCurrent(drivers, schedule?.driver, mapDriverOption),
    [drivers, schedule?.driver],
  );

  const vehicleOptions = useMemo(
    () => mergeOptionsWithCurrent(vehicles, schedule?.vehicle, mapVehicleOption),
    [vehicles, schedule?.vehicle],
  );

  const currentDriver = schedule?.driver;
  const currentVehicle = schedule?.vehicle;

  const selectedDriverOption = useMemo(
    () => (currentDriver?.id ? mapDriverOption(currentDriver) : null),
    [currentDriver],
  );

  const selectedVehicleOption = useMemo(
    () => (currentVehicle?.id ? mapVehicleOption(currentVehicle) : null),
    [currentVehicle],
  );

  const loadDriverOptions = useCallback(async ({ search, page, signal }) => {
    const response = await vehicleDriverService.listDrivers(
      {
        tab: 'drivers',
        is_active: 'true',
        page,
        limit: SEARCH_PAGE_SIZE,
        search: search || undefined,
      },
      { signal },
    );
    const parsed = normalizeDriverList(response);
    return {
      options: parsed.drivers.map(mapDriverOption),
      hasMore:
        (parsed.pagination?.current_page ?? page) < (parsed.pagination?.total_pages ?? 1),
    };
  }, []);

  const loadVehicleOptions = useCallback(async ({ search, page, signal }) => {
    const response = await vehicleDriverService.listVehicles(
      {
        tab: 'vehicles',
        is_active: 'true',
        page,
        limit: SEARCH_PAGE_SIZE,
        search: search || undefined,
      },
      { signal },
    );
    const parsed = normalizeVehicleList(response);
    return {
      options: parsed.vehicles.map(mapVehicleOption),
      hasMore:
        (parsed.pagination?.current_page ?? page) < (parsed.pagination?.total_pages ?? 1),
    };
  }, []);

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editing ? editScheduleSchema : createScheduleSchema),
    defaultValues: {
      route_id: schedule?.routeId || route?.id || '',
      driver_id: schedule?.driverId || '',
      vehicle_id: schedule?.vehicleId || '',
      start_time: toTimeInput(schedule?.startTime),
      reach_time: toTimeInput(schedule?.reachTime),
      fare:
        schedule?.fareAmount !== null && schedule?.fareAmount !== undefined
          ? String(schedule.fareAmount)
          : '',
      schedule_type: schedule?.scheduleType === 'REVERSE' ? 'REVERSE' : 'FORWARD',
      operating_days: Array.isArray(schedule?.operatingDays) ? schedule.operatingDays : [],
      effective_date: '',
      changed_by: '',
      stops_timing: buildInitialStopTimings(routeStops, schedule),
    },
  });

  const { fields: stopFields, replace: replaceStopTimings } = useFieldArray({
    control,
    name: 'stops_timing',
  });

  const driverId = useWatch({ control, name: 'driver_id' });
  const vehicleId = useWatch({ control, name: 'vehicle_id' });
  const scheduleType = useWatch({ control, name: 'schedule_type' });
  const operatingDays = useWatch({ control, name: 'operating_days' }) ?? [];
  const currentStopsTiming = useWatch({ control, name: 'stops_timing' }) ?? [];

  const allDaysSelected = SCHEDULE_DAYS.every((day) => operatingDays.includes(day));

  const handleToggleAllDays = (checked) => {
    setValue('operating_days', checked ? [...SCHEDULE_DAYS] : [], { shouldValidate: true });
  };

  const handleToggleDay = (day, checked) => {
    const next = checked
      ? [...new Set([...operatingDays, day])]
      : operatingDays.filter((item) => item !== day);
    setValue('operating_days', next, { shouldValidate: true });
  };

  const handleScheduleTypeChange = (nextType) => {
    if (nextType === scheduleType) return;
    setValue('schedule_type', nextType, { shouldValidate: true });
    if (routeStops.length === 0) return;

    const existingTimes = new Map(
      currentStopsTiming.map((item) => [item.stop_id, item.estimated_arrival_time ?? '']),
    );
    const orderedStops = nextType === 'REVERSE' ? [...routeStops].reverse() : [...routeStops];
    replaceStopTimings(
      orderedStops.map((stop) => ({
        stop_id: stop.id,
        stop_name: stop.name || 'Stop',
        estimated_arrival_time: editing ? '' : (existingTimes.get(stop.id) ?? ''),
      })),
    );
  };

  const handleFormSubmit = (values) => {
    const payload = editing
      ? buildEditSchedulePayload(values)
      : buildCreateSchedulePayload(values);
    return onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6" noValidate>
      <input type="hidden" {...register('route_id')} />

      <Card>
        <CardHeader>
          <CardTitle>Schedule Details</CardTitle>
          <CardDescription>
            Assign a driver and vehicle, set trip timings and fare, and choose operating days.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <FormField label="Assign Driver" error={errors.driver_id?.message} required>
              <SearchableSelect
                value={driverId || ''}
                onValueChange={(val) => setValue('driver_id', val, { shouldValidate: true })}
                options={driverOptions}
                loadOptions={loadDriverOptions}
                selectedOption={selectedDriverOption}
                placeholder="Select active driver"
                searchPlaceholder="Search driver by name or phone..."
                emptyText="No active drivers found."
                icon={UserCheck}
                iconClassName="text-primary"
                error={errors.driver_id?.message}
              />
            </FormField>

            <FormField label="Vehicle Number" error={errors.vehicle_id?.message} required>
              <SearchableSelect
                value={vehicleId || ''}
                onValueChange={(val) => setValue('vehicle_id', val, { shouldValidate: true })}
                options={vehicleOptions}
                loadOptions={loadVehicleOptions}
                selectedOption={selectedVehicleOption}
                placeholder="Select active vehicle"
                searchPlaceholder="Search vehicle number or model..."
                emptyText="No active vehicles found."
                icon={Bus}
                iconClassName="text-primary"
                error={errors.vehicle_id?.message}
              />
            </FormField>

            <FormField label="Schedule Type" error={errors.schedule_type?.message} required>
              <Select value={scheduleType} onValueChange={handleScheduleTypeChange}>
                <SelectTrigger icon={ArrowLeftRight} iconClassName="text-accent">
                  <SelectValue placeholder="Select schedule type" />
                </SelectTrigger>
                <SelectContent>
                  {SCHEDULE_TYPE_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Start Time" error={errors.start_time?.message} required>
              <Controller
                control={control}
                name="start_time"
                render={({ field }) => (
                  <TimeInput
                    aria-label="Start Time"
                    iconClassName="text-primary"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </FormField>

            <FormField label="Reach Time" error={errors.reach_time?.message} required>
              <Controller
                control={control}
                name="reach_time"
                render={({ field }) => (
                  <TimeInput
                    aria-label="Reach Time"
                    iconClassName="text-accent"
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                  />
                )}
              />
            </FormField>

            <FormField label="Fare (INR)" error={errors.fare?.message} required>
              <Input
                icon={IndianRupee}
                iconClassName="text-primary"
                type="number"
                min="0"
                step="any"
                placeholder="Enter fare amount"
                {...register('fare')}
              />
            </FormField>

            <FormField label="Effective From Date" error={errors.effective_date?.message} required>
              <Input
                icon={Calendar}
                iconClassName="text-primary"
                type="date"
                min={todayIso}
                {...register('effective_date')}
              />
            </FormField>

            <FormField label="Changed By" error={errors.changed_by?.message} required>
              <Input
                icon={User}
                iconClassName="text-accent"
                type="text"
                placeholder="Enter name"
                {...register('changed_by')}
              />
            </FormField>
          </div>

          <FormField label="Select Days" error={errors.operating_days?.message} required>
            <div className="rounded-lg border border-border bg-muted/20 p-3.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <label
                  className={cn(
                    'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                    allDaysSelected
                      ? 'border-primary bg-primary-soft text-foreground'
                      : 'border-border bg-card text-foreground hover:border-primary/50',
                  )}
                >
                  <Checkbox
                    checked={allDaysSelected}
                    onCheckedChange={(checked) => handleToggleAllDays(Boolean(checked))}
                  />
                  <CalendarDays className="size-4 text-primary" />
                  <span>All Days</span>
                </label>

                <span className="h-5 w-px bg-border" aria-hidden="true" />

                {SCHEDULE_DAYS.map((day) => {
                  const checked = operatingDays.includes(day);
                  return (
                    <label
                      key={day}
                      title={SCHEDULE_DAY_LABELS[day]}
                      className={cn(
                        'flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                        checked
                          ? 'border-primary bg-primary-soft text-foreground'
                          : 'border-border bg-card text-muted-foreground hover:border-primary/50 hover:text-foreground',
                      )}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(state) => handleToggleDay(day, Boolean(state))}
                      />
                      <span>{day}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </FormField>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Stop Arrival Timings</CardTitle>
            <CardDescription>
              Set the estimated arrival time for each stop in the{' '}
              {scheduleType === 'REVERSE' ? 'reverse' : 'forward'} route direction.
            </CardDescription>
          </div>
          <Badge variant={scheduleType === 'REVERSE' ? 'accent' : 'primary'} className="self-start sm:self-auto">
            {scheduleType} · {stopFields.length} Stops
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          {errors.stops_timing?.message ? (
            <p className="border-b border-border bg-destructive/5 px-6 py-3 text-sm text-destructive">
              {errors.stops_timing.message}
            </p>
          ) : null}

          {stopFields.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">
              No stops found on this route. Add stops to the route before creating a schedule.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-y border-border bg-muted/40 text-left">
                    <th className="w-28 px-6 py-3 font-semibold text-muted-foreground">
                      Serial Number
                    </th>
                    <th className="px-4 py-3 font-semibold text-muted-foreground">Stops</th>
                    <th className="w-64 px-6 py-3 font-semibold text-muted-foreground">
                      Estimated Arrival time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stopFields.map((field, index) => {
                    const stopError = errors.stops_timing?.[index]?.estimated_arrival_time?.message;
                    return (
                      <tr key={field.id} className="hover:bg-muted/20">
                        <td className="px-6 py-3.5 font-medium text-muted-foreground">
                          <input type="hidden" {...register(`stops_timing.${index}.stop_id`)} />
                          <input type="hidden" {...register(`stops_timing.${index}.stop_name`)} />
                          {index + 1}
                        </td>
                        <td className="px-4 py-3.5">
                          <div className="flex items-center gap-2 font-medium text-foreground">
                            <MapPin className="size-4 shrink-0 text-primary" />
                            <span>{field.stop_name || 'N/A'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-3">
                          <FormField error={stopError}>
                            <Controller
                              control={control}
                              name={`stops_timing.${index}.estimated_arrival_time`}
                              render={({ field: timeField }) => (
                                <TimeInput
                                  containerClassName="w-44"
                                  iconClassName="text-primary"
                                  aria-label={`Estimated arrival time for ${field.stop_name || `stop ${index + 1}`}`}
                                  value={timeField.value}
                                  onChange={timeField.onChange}
                                  onBlur={timeField.onBlur}
                                />
                              )}
                            />
                          </FormField>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" disabled={submitting || stopFields.length === 0}>
          {submitting
            ? editing
              ? 'Updating Schedule...'
              : 'Creating Schedule...'
            : editing
              ? 'Update Schedule'
              : 'Create Schedule'}
        </Button>
      </div>
    </form>
  );
}
