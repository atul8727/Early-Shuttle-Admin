const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export function formatEstimatedDuration(seconds) {
  const sec = numberOrNull(seconds);
  if (sec === null) return 'N/A';
  const minutes = Math.round(sec / 60);
  return `${minutes} min`;
}

function normalizeCoordinates(coordsObj, geoJsonObj) {
  if (coordsObj && (coordsObj.lat !== undefined || coordsObj.lng !== undefined)) {
    return {
      lat: numberOrNull(coordsObj.lat),
      lng: numberOrNull(coordsObj.lng),
    };
  }
  const coords = geoJsonObj?.coordinates;
  if (Array.isArray(coords) && coords.length >= 2) {
    return {
      lat: numberOrNull(coords[1]),
      lng: numberOrNull(coords[0]),
    };
  }
  return { lat: null, lng: null };
}

function normalizeStop(raw = {}, index = 0) {
  const coords = raw.location?.coordinates;
  const lat = numberOrNull(raw.latitude ?? (Array.isArray(coords) ? coords[1] : null));
  const lng = numberOrNull(raw.longitude ?? (Array.isArray(coords) ? coords[0] : null));
  const stopSequence = numberOrNull(raw.stop_sequence ?? raw.RouteStop?.stop_sequence) ?? index + 1;

  return {
    id: raw.id ?? '',
    name: raw.name ?? '',
    stopType: raw.stop_type ?? '',
    latitude: lat,
    longitude: lng,
    stopSequence,
    landmark: raw.landmark ?? '',
    zone: raw.zone ?? '',
  };
}

export function normalizeRoute(raw = {}) {
  const stats = raw.route_stats ?? {};
  return {
    id: raw.id ?? '',
    routeCode: raw.route_code ?? null,
    name: raw.name ?? '',
    startLocation: raw.start_location ?? '',
    lastLocation: raw.last_location ?? '',
    distance: numberOrNull(raw.distance),
    estimatedDuration: numberOrNull(raw.estimated_duration),
    estimatedDurationLabel: formatEstimatedDuration(raw.estimated_duration),
    description: raw.description ?? '',
    isActive: Boolean(raw.is_active),
    routeType: raw.route_type || 'N/A',
    organizationId: raw.organization_id ?? null,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
    totalStops: Number(stats.total_stops) || 0,
    totalSchedules: Number(stats.total_schedules) || 0,
    activeSchedules: Number(stats.active_schedules) || 0,
    inactiveSchedules: Number(stats.inactive_schedules) || 0,
  };
}

export function normalizeRouteList(response) {
  const data = response?.data ?? {};
  return {
    routes: Array.isArray(data.routes) ? data.routes.map(normalizeRoute) : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
    filtersApplied: data.filters_applied ?? {},
  };
}

export function normalizeRouteMetadata(response) {
  const data = response?.data ?? {};
  const routeTypes =
    Array.isArray(data.route_type_enum) && data.route_type_enum.length > 0
      ? data.route_type_enum
      : ['ALL', 'B2C', 'B2B'];
  return {
    nextRouteCode: numberOrNull(data.next_route_code),
    routeTypeEnum: routeTypes,
    organizations: Array.isArray(data.organizations) ? data.organizations : [],
  };
}

export function normalizeRouteDetail(response) {
  const raw = response?.data?.route ?? response?.data ?? response ?? {};
  const base = normalizeRoute(raw);
  const startCoordinates = normalizeCoordinates(
    raw.start_coordinates,
    raw.start_location_coordinate,
  );
  const endCoordinates = normalizeCoordinates(raw.end_coordinates, raw.last_location_coordinate);

  const rawStops = Array.isArray(raw.stops) ? raw.stops : [];
  const stops = rawStops
    .map((stop, index) => normalizeStop(stop, index))
    .sort((a, b) => a.stopSequence - b.stopSequence);

  const firstStop = stops.find((s) => s.stopSequence === 1) ?? stops[0] ?? null;
  const lastStop =
    stops.length > 1
      ? (stops.find((s) => s.stopSequence === stops.length) ?? stops[stops.length - 1])
      : null;
  const intermediateStops = stops.filter((s) => s !== firstStop && s !== lastStop);

  return {
    ...base,
    startCoordinates,
    endCoordinates,
    stops,
    startRoute: {
      id: firstStop?.id ?? '',
      name: firstStop?.name || base.startLocation || '',
      stopType: firstStop?.stopType ?? '',
      landmark: firstStop?.landmark ?? '',
      zone: firstStop?.zone ?? '',
      latitude: firstStop?.latitude ?? startCoordinates.lat ?? '',
      longitude: firstStop?.longitude ?? startCoordinates.lng ?? '',
    },
    endRoute: {
      id: lastStop?.id ?? '',
      name: lastStop?.name || base.lastLocation || '',
      stopType: lastStop?.stopType ?? '',
      landmark: lastStop?.landmark ?? '',
      zone: lastStop?.zone ?? '',
      latitude: lastStop?.latitude ?? endCoordinates.lat ?? '',
      longitude: lastStop?.longitude ?? endCoordinates.lng ?? '',
    },
    intermediateStops: intermediateStops.map((stop) => ({
      id: stop.id,
      name: stop.name,
      stopType: stop.stopType ?? '',
      landmark: stop.landmark ?? '',
      zone: stop.zone ?? '',
      latitude: stop.latitude ?? '',
      longitude: stop.longitude ?? '',
    })),
  };
}

export function normalizeStopItem(raw = {}) {
  return {
    id: raw.id ?? '',
    name: raw.name ?? '',
    stopType: raw.stop_type ?? '',
    landmark: raw.landmark ?? '',
    zone: raw.zone ?? '',
    latitude: numberOrNull(raw.latitude),
    longitude: numberOrNull(raw.longitude),
    routesCount: Number(raw.routes_count) || 0,
  };
}

export function normalizeStopList(response) {
  const data = response?.data ?? {};
  return {
    stops: Array.isArray(data.stops) ? data.stops.map(normalizeStopItem) : [],
    pagination: data.pagination ?? {
      current_page: 1,
      total_pages: 1,
      total_items: 0,
      items_per_page: 20,
    },
  };
}
