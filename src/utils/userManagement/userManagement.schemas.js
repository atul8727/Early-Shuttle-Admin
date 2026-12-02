import { z } from 'zod';

const name = z
  .string()
  .trim()
  .min(2, 'Name must be at least 2 characters.')
  .regex(/^[A-Za-z][A-Za-z '-]*$/, 'Use letters, spaces, hyphens or apostrophes only.');

const phone = z
  .string()
  .trim()
  .regex(/^(?:\+91\d{10}|0\d{10}|\d{10})$/, 'Enter a valid Indian phone number.');

const password = z
  .string()
  .min(8, 'Password must be at least 8 characters.')
  .regex(/[A-Z]/, 'Include an uppercase letter.')
  .regex(/[a-z]/, 'Include a lowercase letter.')
  .regex(/\d/, 'Include a number.')
  .regex(/[^A-Za-z0-9]/, 'Include a special character.');

export const createUserSchema = z.object({
  name,
  email: z.string().trim().email('Enter a valid email address.'),
  phone_number: phone,
  password,
});

export const editUserSchema = z.object({
  name,
  email: z.string().trim().email('Enter a valid email address.'),
  corporate_email: z.string().trim(),
  account_status: z.enum(['ACTIVE', 'INACTIVE']),
});
