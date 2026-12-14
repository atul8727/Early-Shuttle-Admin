import { format } from 'date-fns';
import { z } from 'zod';
import { SCHEDULE_DAYS } from '@/config/scheduleMaster/scheduleMaster.config';

const TIME_REGEX = /^\d{2}:\d{2}(?::\d{2})?$/;

export function ensureSeconds(value) {
  if (!value) return '';
  const trimmed = String(value).trim();
  if (/^\d{2}:\d{2}$/.test(trimmed)) return `${trimmed}:00`;
  return trimmed;
}

export function toTimeInput(value) {
  if (!value) return '';
  const trimmed = String(value).trim();
  if (/^\d{2}:\d{2}:\d{2}$/.test(trimmed)) return trimmed.slice(0, 5);
  return trimmed;
}

const timeField = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .regex(TIME_REGEX, `Enter a valid ${label.toLowerCase()}.`);

const stopTimingSchema = z.object({
  stop_id: z.string().trim().min(1, 'Stop ID is required.'),
  stop_name: z.string().optional(),
  estimated_arrival_time: timeField('Estimated arrival time'),
});

const fareField = z
  .union([z.string(), z.number()])
  .transform((val) => (typeof val === 'string' ? val.trim() : val))
  .refine((val) => val !== '', 'Fare is required.')
  .transform((val) => Number(val))
  .refine((val) => !Number.isNaN(val) && val >= 0, 'Fare must be 0 or greater.');

export const scheduleSchema = z.object({
  route_id: z.string().trim().min(1, 'Route is required.'),
  driver_id: z.string().trim().min(1, 'Please assign a driver.'),
  vehicle_id: z.string().trim().min(1, 'Please select a vehicle.'),
  start_time: timeField('Start time'),
  reach_time: timeField('Reach time'),
  fare: fareField,
  effective_date: z
    .string()
    .trim()
    .min(1, 'Effective from date is required.')
    .refine(
      (val) => val >= format(new Date(), 'yyyy-MM-dd'),
      'Effective from date cannot be in the past.',
    ),
  changed_by: z.string().trim().min(1, 'Changed by is required.'),
  operating_days: z
    .array(z.enum(SCHEDULE_DAYS))
    .min(1, 'Select at least one operating day.'),
  schedule_type: z.enum(['FORWARD', 'REVERSE'], {
    error: () => 'Select a valid schedule type.',
  }),
  stops_timing: z
    .array(stopTimingSchema)
    .min(1, 'At least one stop arrival time is required.'),
});

export const createScheduleSchema = scheduleSchema;
export const editScheduleSchema = scheduleSchema;

export function buildCreateSchedulePayload(values) {
  const orderedDays = SCHEDULE_DAYS.filter((day) => values.operating_days.includes(day));
  return {
    route_id: values.route_id.trim(),
    driver_id: values.driver_id.trim(),
    vehicle_id: values.vehicle_id.trim(),
    effective_date: values.effective_date?.trim() ?? '',
    changed_by: values.changed_by?.trim() ?? '',
    start_time: ensureSeconds(values.start_time),
    reach_time: ensureSeconds(values.reach_time),
    fare: Number(values.fare),
    operating_days: orderedDays,
    schedule_type: values.schedule_type,
    stops_timing: values.stops_timing.map((item) => ({
      stop_id: item.stop_id,
      estimated_arrival_time: ensureSeconds(item.estimated_arrival_time),
    })),
  };
}

export function buildEditSchedulePayload(values) {
  return buildCreateSchedulePayload(values);
}

const capacityNumberField = z
  .union([z.string(), z.number()])
  .transform((val) => (typeof val === 'string' ? val.trim() : val))
  .refine((val) => val !== '', 'Total seating capacity is required.')
  .transform((val) => Number(val))
  .refine(
    (val) => Number.isFinite(val) && Number.isInteger(val) && val >= 1,
    'Capacity must be a whole number of at least 1.',
  );

export const capacitySchema = z.object({
  dates: z
    .array(z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date.'))
    .min(1, 'Select at least one date.'),
  total_seating_capacity: capacityNumberField,
  changed_by: z.string().trim().min(1, 'Changed by is required.'),
});

export function buildCapacityPayload(values) {
  const dates = Array.from(
    new Set((values.dates ?? []).map((d) => String(d).trim()).filter(Boolean)),
  ).sort();
  return {
    dates,
    total_seating_capacity: Number(values.total_seating_capacity),
    changed_by: values.changed_by.trim(),
  };
}
