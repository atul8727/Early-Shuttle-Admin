import { z } from 'zod';
import {
  NOTIFICATION_MODES,
  NOTIFICATION_TYPES,
} from '@/config/notifications/notifications.config';

export const notificationSchema = z
  .object({
    send_to: z.enum([
      NOTIFICATION_MODES.specificUser,
      NOTIFICATION_MODES.csvUsers,
      NOTIFICATION_MODES.allUsers,
    ]),
    type: z.enum(NOTIFICATION_TYPES, {
      error: () => 'Select a notification type.',
    }),
    title: z.string().trim().min(1, 'Notification title is required.'),
    body: z.string().trim().min(1, 'Notification message is required.'),
    user_id: z.string().trim().optional(),
    file: z.any().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.send_to === NOTIFICATION_MODES.specificUser && !data.user_id?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['user_id'],
        message: 'Please select an active user.',
      });
    }

    if (data.send_to === NOTIFICATION_MODES.csvUsers) {
      const hasFile = typeof File !== 'undefined' && data.file instanceof File;
      if (!hasFile) {
        ctx.addIssue({
          code: 'custom',
          path: ['file'],
          message: 'Please upload a .csv file.',
        });
      } else if (!data.file.name?.toLowerCase().endsWith('.csv')) {
        ctx.addIssue({
          code: 'custom',
          path: ['file'],
          message: 'Only .csv files are supported.',
        });
      }
    }
  });

export function buildSendOnePayload(values) {
  return {
    user_id: values.user_id.trim(),
    type: values.type,
    title: values.title.trim(),
    body: values.body.trim(),
  };
}

export function buildBroadcastPayload(values) {
  return {
    type: values.type,
    title: values.title.trim(),
    body: values.body.trim(),
  };
}

export function buildCsvFormData(values) {
  const formData = new FormData();
  formData.append('file', values.file);
  formData.append('title', values.title.trim());
  formData.append('body', values.body.trim());
  formData.append('type', values.type);
  return formData;
}
