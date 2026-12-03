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
