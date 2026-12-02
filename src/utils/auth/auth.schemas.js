import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Enter your email address')
  .pipe(z.email('Enter a valid email address'));

/** Same password rules the old admin panel enforced before calling save-password. */
export const passwordRule = z
  .string()
  .min(8, 'Use at least 8 characters')
  .regex(/[A-Z]/, 'Add an uppercase letter')
  .regex(/[a-z]/, 'Add a lowercase letter')
  .regex(/\d/, 'Add a number')
  .regex(/[!@#$%^&*(),.?":{}|<>]/, 'Add a special character');

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
});

export const forgotPasswordSchema = z.object({ identifier: email });

export const resetPasswordSchema = z
  .object({
    identifier: email,
    otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit code'),
    password: passwordRule,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });
