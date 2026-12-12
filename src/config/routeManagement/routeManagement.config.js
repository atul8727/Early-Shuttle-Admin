export const ROUTE_PAGE_SIZE = 10;
export const STOP_PAGE_SIZE = 20;

export const ROUTE_MANAGEMENT_TABS = {
  routes: 'routes',
  stops: 'stops',
};

export const ROUTE_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export const STOP_TYPES = {
  PICKUP: 'PICKUP',
  DROP: 'DROP',
};

export const STOP_TYPE_OPTIONS = [
  { value: STOP_TYPES.PICKUP, label: 'Pickup' },
  { value: STOP_TYPES.DROP, label: 'Drop' },
];

export const STOP_TYPE_FILTER_OPTIONS = [{ value: 'ALL', label: 'All Types' }, ...STOP_TYPE_OPTIONS];

export function getStopTypeLabel(stopType) {
  if (stopType === STOP_TYPES.PICKUP) return 'Pickup';
  if (stopType === STOP_TYPES.DROP) return 'Drop';
  return '—';
}

export function getStopTypeBadgeVariant(stopType) {
  if (stopType === STOP_TYPES.PICKUP) return 'primary';
  if (stopType === STOP_TYPES.DROP) return 'info';
  return 'neutral';
}

/** Drops undefined, null, and blank string params before building export queries. */
export function cleanExportParams(params = {}) {
  const cleaned = {};
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    const normalized = typeof value === 'string' ? value.trim() : value;
    if (normalized === '') return;
    cleaned[key] = normalized;
  });
  return cleaned;
}
