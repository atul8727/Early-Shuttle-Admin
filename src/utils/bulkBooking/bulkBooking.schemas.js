import { z } from 'zod';
import {
  CREDIT_RIDE_ALLOWED_EXTENSIONS,
  CREDIT_RIDE_MAX_FILE_BYTES,
  FREE_RIDE_ALLOWED_EXTENSIONS,
  FREE_RIDE_MAX_FILE_BYTES,
  PRE_BOOKING_ALLOWED_EXTENSIONS,
  PRE_BOOKING_MAX_FILE_BYTES,
} from '@/config/bulkBooking/bulkBooking.config';

export function validateUploadFile(
  file,
  { allowedExtensions = PRE_BOOKING_ALLOWED_EXTENSIONS, maxBytes = PRE_BOOKING_MAX_FILE_BYTES } = {},
) {
  if (!file) {
    return { valid: false, error: 'Please select a CSV or Excel file to upload.' };
  }

  const fileName = String(file.name || '').toLowerCase();
  const hasValidExt = allowedExtensions.some((ext) => fileName.endsWith(ext));
  if (!hasValidExt) {
    return {
      valid: false,
      error: `Invalid file type. Only ${allowedExtensions.join(', ')} files are allowed.`,
    };
  }

  if (file.size <= 0) {
    return { valid: false, error: 'The selected file is empty.' };
  }

  if (file.size >= maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return { valid: false, error: `File size must be less than ${maxMb} MB.` };
  }

  return { valid: true, error: '' };
}

export function validatePreBookingFile(file) {
  return validateUploadFile(file, {
    allowedExtensions: PRE_BOOKING_ALLOWED_EXTENSIONS,
    maxBytes: PRE_BOOKING_MAX_FILE_BYTES,
  });
}

export function validateFreeRideFile(file) {
  return validateUploadFile(file, {
    allowedExtensions: FREE_RIDE_ALLOWED_EXTENSIONS,
    maxBytes: FREE_RIDE_MAX_FILE_BYTES,
  });
}

export function validateCreditRideFile(file) {
  return validateUploadFile(file, {
    allowedExtensions: CREDIT_RIDE_ALLOWED_EXTENSIONS,
    maxBytes: CREDIT_RIDE_MAX_FILE_BYTES,
  });
}

export function formatFileSize(bytes) {
  if (bytes === null || bytes === undefined || Number.isNaN(Number(bytes))) return '';
  const size = Number(bytes);
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(2)} MB`;
}

export const manualFreeRideSchema = z.object({
  phone_number: z.string().trim().min(1, 'Registered phone number is required.'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Quantity must be a positive integer.' })
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.'),
  expires_at: z.string().optional(),
  reason: z.string().optional(),
});

export function buildManualFreeRidePayload(values) {
  const expiresAt = values.expires_at?.trim();
  const reason = values.reason?.trim();
  return {
    phone_number: values.phone_number.trim(),
    quantity: Number(values.quantity),
    expires_at: expiresAt ? expiresAt : null,
    reason: reason ? reason : null,
  };
}

export const manualCreditRideSchema = z.object({
  user_phone: z.string().trim().min(1, 'Employee phone number is required.'),
  booking_id: z.string().trim().min(1, 'Booking ID is required.'),
});

export function buildManualCreditRidePayload(values) {
  return {
    user_phone: values.user_phone.trim(),
    booking_id: String(values.booking_id).trim(),
  };
}
