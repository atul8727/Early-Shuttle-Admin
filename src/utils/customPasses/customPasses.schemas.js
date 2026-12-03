import { z } from 'zod';

const positiveInteger = (label) =>
  z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z
      .number({
        error: (issue) =>
          issue.input === undefined
            ? `${label} is required.`
            : `Enter a valid ${label.toLowerCase()}.`,
      })
      .refine(Number.isFinite, `Enter a valid ${label.toLowerCase()}.`)
      .int(`${label} must be a whole number.`)
      .positive(`${label} must be greater than 0.`),
  );

export const customPassSchema = z.object({
  name: z.string().trim().min(2, 'Pass name must be at least 2 characters.'),
  validity_period: positiveInteger('Validity period'),
  rides: positiveInteger('Number of rides'),
  carry_forward_enabled: z.enum(['true', 'false'], {
    error: () => 'Select carry forward option.',
  }),
});

export const createCustomPassSchema = customPassSchema;
export const editCustomPassSchema = customPassSchema;

export function buildCustomPassPayload(values) {
  return {
    name: values.name.trim(),
    validity_period: Number(values.validity_period),
    rides: Number(values.rides),
    carry_forward_enabled: values.carry_forward_enabled === 'true',
  };
}
