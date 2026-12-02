import { z } from 'zod';

const requiredNumber = (label, { min, max, positive, integer } = {}) =>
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
        .refine(Number.isFinite, `Enter a valid ${label.toLowerCase()}.`);

      if (integer) schema = schema.int(`${label} must be a whole number.`);
      if (positive) schema = schema.positive(`${label} must be greater than 0.`);
      if (min !== undefined) schema = schema.min(min, `${label} must be at least ${min}.`);
      if (max !== undefined) schema = schema.max(max, `${label} must be at most ${max}.`);
      return schema;
    })(),
  );

const phone = z
  .string()
  .trim()
  .regex(/^(?:\+91\d{10}|0\d{10}|\d{10})$/, 'Enter a valid Indian phone number.');

const vehicleSchema = z.object({
  vehicle_number: z.string().trim().min(1, 'Vehicle number is required.'),
  seating_capacity: requiredNumber('Seating capacity', { positive: true, integer: true }),
  chassis_number: z.string().trim().min(3, 'Chassis number must be at least 3 characters.'),
  registration_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Registration date is required.'),
  created_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Creation date is required.'),
  owner_name: z.string().trim().min(2, 'Owner name must be at least 2 characters.'),
  phone_number: phone,
  vehicle_model: z.string().trim().min(2, 'Make/Model must be at least 2 characters.'),
  owner_address: z.string().trim().min(5, 'Owner address must be at least 5 characters.'),
});

const driverSchema = z.object({
  full_name: z.string().trim().min(2, 'Driver name must be at least 2 characters.'),
  phone_number: phone,
  license_number: z
    .string()
    .trim()
    .regex(/^[A-Z]{2}\d{2}\s?\d{11}$/, 'Enter a valid license number (e.g. UP32 20110012345).'),
  experience: requiredNumber('Experience', { integer: true, min: 0, max: 50 }),
  address: z.string().trim().min(5, 'Address must be at least 5 characters.'),
  aadhaar_number: z
    .string()
    .trim()
    .regex(/^\d{12}$/, 'Aadhaar number must be exactly 12 digits.'),
  pan_number: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{5}[0-9]{4}[A-Z]$/, 'Enter a valid 10-character PAN number.'),
  pin: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Login PIN must be exactly 6 digits.'),
});

export const createVehicleSchema = vehicleSchema;
export const editVehicleSchema = vehicleSchema;
export const createDriverSchema = driverSchema;
export const editDriverSchema = driverSchema;

export function buildVehiclePayload(values) {
  return {
    vehicle_number: values.vehicle_number.trim(),
    seating_capacity: Number(values.seating_capacity),
    chassis_number: values.chassis_number.trim(),
    registration_date: values.registration_date.trim(),
    created_date: values.created_date.trim(),
    owner_name: values.owner_name.trim(),
    phone_number: values.phone_number.trim(),
    vehicle_model: values.vehicle_model.trim(),
    owner_address: values.owner_address.trim(),
  };
}

export function buildDriverPayload(values) {
  return {
    full_name: values.full_name.trim(),
    phone_number: values.phone_number.trim(),
    license_number: values.license_number.trim().toUpperCase(),
    experience: Number(values.experience),
    address: values.address.trim(),
    aadhaar_number: values.aadhaar_number.trim(),
    pan_number: values.pan_number.trim().toUpperCase(),
    pin: values.pin.trim(),
  };
}
