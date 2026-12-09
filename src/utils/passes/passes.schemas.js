import { z } from 'zod';

const positiveNumber = (label, { integer = false } = {}) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    (() => {
      let schema = z
        .number({
          error: (issue) =>
            issue.input === undefined
              ? `${label} is required.`
              : `Enter a valid ${label.toLowerCase()}.`,
        })
        .refine(Number.isFinite, `Enter a valid ${label.toLowerCase()}.`)
        .positive(`${label} must be greater than 0.`);

      if (integer) {
        schema = schema.int(`${label} must be a whole number.`);
      }
      return schema;
    })(),
  );

export const passSchema = z.object({
  name: z.string().trim().min(2, 'Pass name must be at least 2 characters.'),
  price: positiveNumber('Price'),
  custom_pass_type_id: z.string().trim().min(1, 'Please select a pass type.'),
  price_per_ride: positiveNumber('Price per ride'),
  rides: positiveNumber('Number of rides', { integer: true }),
  validity_period: z.union([z.string(), z.number()]).optional(),
  route_ids: z
    .array(z.string().trim().min(1))
    .min(1, 'Select at least 1 route for this pass.'),
});

export const createPassSchema = passSchema;
export const editPassSchema = passSchema;

export function buildPassPayload(values) {
  return {
    name: values.name.trim(),
    price: Number(values.price),
    custom_pass_type_id: values.custom_pass_type_id.trim(),
    price_per_ride: Number(values.price_per_ride),
    rides: Number(values.rides),
    route_ids: values.route_ids,
  };
}

function nonNegativeIntegerField(label) {
  return z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z
      .number({
        error: (issue) =>
          issue.input === undefined
            ? `${label} is required.`
            : 'Enter a valid number of rides.',
      })
      .refine(Number.isFinite, 'Enter a valid number of rides.')
      .int(`${label} must be a whole number.`)
      .min(0, `${label} cannot be negative.`),
  );
}

export const updatePurchasedPassSchema = z.object({
  valid_until: z
    .string()
    .trim()
    .min(1, 'Valid until date is required.')
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Enter a valid date (YYYY-MM-DD).'),
  total_rides: nonNegativeIntegerField('Total rides'),
  rides_remaining: nonNegativeIntegerField('Remaining rides'),
});

export function buildUpdatePurchasedPassPayload(values) {
  return {
    valid_until: `${values.valid_until.trim()}T23:59:59+05:30`,
    total_rides: Number(values.total_rides),
    rides_remaining: Number(values.rides_remaining),
  };
}
