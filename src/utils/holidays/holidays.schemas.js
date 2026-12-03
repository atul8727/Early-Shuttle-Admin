import { z } from 'zod';

export const holidaySchema = z.object({
  holiday_name: z.string().trim().min(1, 'Holiday name is required.'),
  holiday_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Holiday date is required.'),
});

export function buildCreateHolidayPayload(values) {
  return {
    holiday_date: values.holiday_date.trim(),
    holiday_name: values.holiday_name.trim(),
    is_active: true,
  };
}

export function buildEditHolidayPayload(values, currentIsActive) {
  return {
    holiday_date: values.holiday_date.trim(),
    holiday_name: values.holiday_name.trim(),
    is_active: currentIsActive ?? true,
  };
}
