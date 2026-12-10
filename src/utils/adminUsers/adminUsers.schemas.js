import { z } from 'zod';

const nameSchema = z.string().trim().min(2, 'Name must be at least 2 characters.');
const permissionsSchema = z.array(z.string()).default([]);

export const createAdminUserSchema = z.object({
  name: nameSchema,
  email: z.string().trim().min(1, 'Email is required.').email('Enter a valid email address.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  permissions: permissionsSchema,
});

export const editAdminUserSchema = z.object({
  name: nameSchema,
  email: z.string().optional(),
  permissions: permissionsSchema,
});

export function buildCreateAdminUserPayload(values) {
  return {
    name: values.name.trim(),
    email: values.email.trim(),
    password: values.password,
    permissions: Array.isArray(values.permissions) ? values.permissions : [],
  };
}

export function buildUpdateAdminUserPayload(values) {
  return {
    name: values.name.trim(),
    permissions: Array.isArray(values.permissions) ? values.permissions : [],
  };
}
