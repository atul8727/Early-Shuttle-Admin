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

const stopSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, 'Stop name must be at least 2 characters.'),
  latitude: requiredNumber('Latitude', { min: -90, max: 90 }),
  longitude: requiredNumber('Longitude', { min: -180, max: 180 }),
});

export const createRouteSchema = z.object({
  route_code: requiredNumber('Route code', { positive: true }),
  route_type: z.enum(['ALL', 'B2C', 'B2B'], {
    error: () => 'Select a valid route type.',
  }),
  distance: requiredNumber('Distance', { positive: true }),
  estimated_duration_minutes: requiredNumber('Estimated time', { positive: true }).refine(
    (minutes) => Math.round(minutes * 60) >= 5,
    'Estimated duration must be at least 5 seconds.',
  ),
  organization_id: z.string().trim().optional(),
  start_route: stopSchema,
  end_route: stopSchema,
  stops: z
    .array(stopSchema)
    .min(1, 'Add at least 1 intermediate stop.')
    .max(40, 'Maximum 40 intermediate stops are allowed.'),
});

export const editRouteSchema = createRouteSchema;

function formatStopPayload(stop) {
  const result = {
    name: stop.name.trim(),
    latitude: Number(stop.latitude),
    longitude: Number(stop.longitude),
  };
  if (stop.id) {
    result.id = stop.id;
  }
  return result;
}

export function buildCreateRoutePayload(values) {
  const payload = {
    route_code: Number(values.route_code),
    route_type: values.route_type,
    distance: Number(values.distance),
    estimated_duration: Math.round(Number(values.estimated_duration_minutes) * 60),
    start_route: formatStopPayload(values.start_route),
    end_route: formatStopPayload(values.end_route),
    stops: values.stops.map(formatStopPayload),
  };

  if (values.route_type === 'B2B' && values.organization_id?.trim()) {
    payload.organization_id = values.organization_id.trim();
  }

  return payload;
}

export const buildEditRoutePayload = buildCreateRoutePayload;
