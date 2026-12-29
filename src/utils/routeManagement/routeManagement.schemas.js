import { z } from 'zod';
import { STOP_TYPES } from '@/config/routeManagement/routeManagement.config';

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

const optionalPositiveNumber = (label) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return undefined;
      if (typeof val === 'string' && val.trim() === '') return undefined;
      return Number(val);
    },
    z
      .number({
        error: () => `Enter a valid ${label.toLowerCase()}.`,
      })
      .refine(Number.isFinite, `Enter a valid ${label.toLowerCase()}.`)
      .positive(`${label} must be greater than 0.`)
      .optional(),
  );

const baseStopFields = {
  name: z.string().trim().min(2, 'Stop name must be at least 2 characters.'),
  latitude: requiredNumber('Latitude', { min: -90, max: 90 }),
  longitude: requiredNumber('Longitude', { min: -180, max: 180 }),
  landmark: z.string().trim().optional(),
  zone: z.string().trim().optional(),
};

export const createStopSchema = z.object({
  ...baseStopFields,
  stop_type: z.enum([STOP_TYPES.PICKUP, STOP_TYPES.DROP], {
    error: () => 'Stop type is required',
  }),
});

export const editStopSchema = z.object({
  ...baseStopFields,
  stop_type: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : val),
    z
      .enum([STOP_TYPES.PICKUP, STOP_TYPES.DROP], {
        error: () => 'Select a valid stop type.',
      })
      .optional(),
  ),
});

export const stopFormSchema = createStopSchema;

export function buildCreateStopPayload(values) {
  const payload = {
    name: values.name.trim(),
    stop_type: String(values.stop_type).toUpperCase(),
    latitude: Number(values.latitude),
    longitude: Number(values.longitude),
  };

  const landmark = values.landmark?.trim();
  const zone = values.zone?.trim();
  if (landmark) payload.landmark = landmark;
  if (zone) payload.zone = zone;

  return payload;
}

export function buildUpdateStopPayload(values, initialStop = {}) {
  const payload = {};

  const nextName = values.name.trim();
  if (nextName !== String(initialStop.name ?? '').trim()) {
    payload.name = nextName;
  }

  const nextStopType = values.stop_type ? String(values.stop_type).toUpperCase() : '';
  const prevStopType = initialStop.stopType ? String(initialStop.stopType).toUpperCase() : '';
  if (nextStopType && nextStopType !== prevStopType) {
    payload.stop_type = nextStopType;
  }

  const nextLandmark = values.landmark?.trim() ?? '';
  if (nextLandmark !== String(initialStop.landmark ?? '').trim()) {
    payload.landmark = nextLandmark;
  }

  const nextZone = values.zone?.trim() ?? '';
  if (nextZone !== String(initialStop.zone ?? '').trim()) {
    payload.zone = nextZone;
  }

  const nextLat = Number(values.latitude);
  const nextLng = Number(values.longitude);
  const prevLat = Number(initialStop.latitude);
  const prevLng = Number(initialStop.longitude);
  if (nextLat !== prevLat || nextLng !== prevLng) {
    payload.latitude = nextLat;
    payload.longitude = nextLng;
  }

  return payload;
}

const selectedStopSchema = z
  .object({
    id: z.string().trim().min(1, 'Please select a stop.'),
    name: z.string().optional(),
    stopType: z.string().optional(),
    landmark: z.string().optional(),
    zone: z.string().optional(),
    latitude: z.union([z.number(), z.string()]).optional(),
    longitude: z.union([z.number(), z.string()]).optional(),
  })
  .nullable()
  .refine((val) => Boolean(val && val.id), 'Please select a stop.');

export const createRouteSchema = z
  .object({
    route_code: requiredNumber('Route code', { positive: true }),
    route_type: z.enum(['ALL', 'B2C', 'B2B'], {
      error: () => 'Select a valid route type.',
    }),
    distance: optionalPositiveNumber('Distance'),
    estimated_duration_minutes: requiredNumber('Estimated time', { positive: true }).refine(
      (minutes) => Math.round(minutes * 60) >= 5,
      'Estimated duration must be at least 5 seconds.',
    ),
    description: z.string().trim().optional(),
    organization_id: z.string().trim().optional(),
    start_route: selectedStopSchema,
    end_route: selectedStopSchema,
    stops: z
      .array(selectedStopSchema)
      .max(40, 'Maximum 40 intermediate stops are allowed.'),
  })
  .superRefine((values, ctx) => {
    const seen = new Set();

    const registerStopId = (id, path) => {
      if (!id) return;
      if (seen.has(id)) {
        ctx.addIssue({
          code: 'custom',
          message: 'Same stop cannot be selected twice on a route.',
          path,
        });
        return;
      }
      seen.add(id);
    };

    registerStopId(values.start_route?.id, ['start_route']);
    values.stops?.forEach((stop, index) => {
      registerStopId(stop?.id, ['stops', index]);
    });
    registerStopId(values.end_route?.id, ['end_route']);
  });

export const editRouteSchema = createRouteSchema;

export function getRouteStopIds(values) {
  return [
    values?.start_route?.id,
    ...(values?.stops ?? []).map((stop) => stop?.id),
    values?.end_route?.id,
  ].filter(Boolean);
}

export function buildCreateRoutePayload(values) {
  const payload = {
    route_code: Number(values.route_code),
    route_type: values.route_type,
    estimated_duration: Math.round(Number(values.estimated_duration_minutes) * 60),
    stop_ids: getRouteStopIds(values),
  };

  const description = (values.description ?? '').trim();
  if (description) {
    payload.description = description;
  }

  if (values.distance !== undefined && values.distance !== null && values.distance !== '') {
    payload.distance = Number(values.distance);
  }

  if (values.route_type === 'B2B' && values.organization_id?.trim()) {
    payload.organization_id = values.organization_id.trim();
  }

  return payload;
}

export function buildEditRoutePayload(values, initialDescription = '') {
  const payload = buildCreateRoutePayload(values);
  if (payload.description === undefined && String(initialDescription ?? '').trim()) {
    payload.description = '';
  }
  return payload;
}

export function buildRouteStatusUpdatePayload(detail = {}, isActive) {
  const stopIds = (detail.stops ?? []).map((stop) => stop?.id).filter(Boolean);
  const payload = {
    is_active: Boolean(isActive),
  };

  if (detail.routeCode !== null && detail.routeCode !== undefined && detail.routeCode !== '') {
    payload.route_code = Number(detail.routeCode);
  }
  if (detail.routeType && detail.routeType !== 'N/A') {
    payload.route_type = detail.routeType;
  }
  if (detail.estimatedDuration !== null && detail.estimatedDuration !== undefined) {
    payload.estimated_duration = Number(detail.estimatedDuration);
  }
  if (detail.distance !== null && detail.distance !== undefined && Number(detail.distance) > 0) {
    payload.distance = Number(detail.distance);
  }
  if (typeof detail.description === 'string' && detail.description.trim()) {
    payload.description = detail.description.trim();
  }
  if (detail.routeType === 'B2B' && detail.organizationId) {
    payload.organization_id = String(detail.organizationId).trim();
  }
  if (stopIds.length > 0) {
    payload.stop_ids = stopIds;
  }

  return payload;
}
