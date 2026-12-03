import { z } from 'zod';
import {
  ALLOWED_BANNER_IMAGE_TYPES,
  MAX_BANNER_IMAGE_BYTES,
} from '@/config/banners/banners.config';

export const createBannerSchema = z
  .object({
    title: z.string().trim().min(1, 'Banner title is required.'),
    sort_order: z.preprocess(
      (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
      z
        .number({
          error: (issue) =>
            issue.input === undefined
              ? 'Sort order is required.'
              : 'Enter a valid sort order.',
        })
        .refine(Number.isFinite, 'Enter a valid sort order.')
        .int('Sort order must be a whole number.')
        .min(0, 'Sort order must be 0 or greater.'),
    ),
    click_type: z.enum(['NONE', 'INTERNAL', 'EXTERNAL'], {
      error: () => 'Select a valid tap action.',
    }),
    screen: z.string().trim().optional(),
    target_id: z.string().trim().optional(),
    external_url: z.string().trim().optional(),
    image: z
      .custom((file) => typeof File !== 'undefined' && file instanceof File, {
        message: 'Banner image is required.',
      })
      .refine(
        (file) => ALLOWED_BANNER_IMAGE_TYPES.includes(file.type),
        'Only JPG, PNG, or WEBP images are allowed.',
      )
      .refine(
        (file) => file.size < MAX_BANNER_IMAGE_BYTES,
        'Image must be smaller than 5 MB.',
      ),
  })
  .superRefine((data, ctx) => {
    if (data.click_type === 'INTERNAL') {
      if (!data.screen?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['screen'],
          message: 'Screen is required for internal links.',
        });
      }
      if (!data.target_id?.trim()) {
        ctx.addIssue({
          code: 'custom',
          path: ['target_id'],
          message: 'Target ID is required for internal links.',
        });
      }
    }
    if (data.click_type === 'EXTERNAL' && !data.external_url?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['external_url'],
        message: 'External URL is required for external links.',
      });
    }
  });

export function buildBannerFormData(values) {
  const formData = new FormData();
  const clickType = String(values.click_type || 'NONE').toUpperCase();

  formData.append('title', values.title.trim());
  formData.append('sort_order', String(values.sort_order));
  formData.append('click_type', clickType);
  formData.append('image', values.image);

  if (clickType === 'INTERNAL') {
    formData.append('screen', values.screen.trim());
    formData.append('target_id', values.target_id.trim());
  } else if (clickType === 'EXTERNAL') {
    formData.append('external_url', values.external_url.trim());
  }

  return formData;
}
