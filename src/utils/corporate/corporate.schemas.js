import { z } from 'zod';

const DOMAIN_REGEX = /^(?!-)[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+$/;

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

export const organizationSchema = z.object({
  name: z.string().trim().min(2, 'Organization name must be at least 2 characters.'),
  address: z.string().trim().min(5, 'Address must be at least 5 characters.'),
  domain_name: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, 'Domain name must be at least 3 characters.')
    .regex(DOMAIN_REGEX, 'Enter a valid domain (e.g. techcorp.com).'),
  launch_date: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Launch date is required.'),
});

export const createOrganizationSchema = organizationSchema;
export const editOrganizationSchema = organizationSchema;

export function buildOrganizationPayload(values) {
  return {
    name: values.name.trim(),
    address: values.address.trim(),
    domain_name: values.domain_name.trim().toLowerCase(),
    launch_date: values.launch_date.trim(),
  };
}

const employeeBaseFields = {
  organization_id: z.string().trim().min(1, 'Organization ID is required.'),
  name: z.string().trim().min(2, 'Name must be at least 2 characters.'),
  personal_email: z.string().trim().email('Enter a valid personal email.'),
  corporate_email: z.string().trim().email('Enter a valid corporate email.'),
  phone_number: phone,
};

export const createEmployeeSchema = z.object({
  ...employeeBaseFields,
  password,
});

export const editEmployeeSchema = z.object(employeeBaseFields);

export function buildCreateEmployeePayload(values) {
  return {
    organization_id: values.organization_id.trim(),
    name: values.name.trim(),
    personal_email: values.personal_email.trim(),
    phone_number: values.phone_number.trim(),
    password: values.password,
    corporate_email: values.corporate_email.trim(),
  };
}

export function buildEditEmployeePayload(values) {
  return {
    organization_id: values.organization_id.trim(),
    corporate_email: values.corporate_email.trim(),
    name: values.name.trim(),
    personal_email: values.personal_email.trim(),
    phone_number: values.phone_number.trim(),
  };
}
