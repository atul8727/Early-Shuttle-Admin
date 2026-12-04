import { format } from 'date-fns';

const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

export function formatScheduleTime(value) {
  if (!value) return 'N/A';
  const [hoursStr, minutesStr] = String(value).split(':');
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) return String(value);
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function normalizeSchedule(raw = {}) {
  const route = raw.route ?? {};
  const driver = raw.driver ?? {};
  const vehicle = raw.vehicle ?? {};
  const stats = raw.route_stats ?? {};

  return {
    id: raw.id ?? '',
    driverId: raw.driver_id ?? driver.id ?? '',
    vehicleId: raw.vehicle_id ?? vehicle.id ?? '',
    routeId: raw.route_id ?? route.id ?? '',
    startTime: raw.start_time ?? '',
    reachTime: raw.reach_time ?? '',
    startTimeLabel: formatScheduleTime(raw.start_time),
    reachTimeLabel: formatScheduleTime(raw.reach_time),
    fareAmount: numberOrNull(raw.fare_amount),
    operatingDays: Array.isArray(raw.operating_days) ? raw.operating_days : [],
    scheduleType: raw.schedule_type || 'N/A',
    isActive: Boolean(raw.is_active),
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
    route: {
      id: route.id ?? raw.route_id ?? '',
      name: route.name ?? '',
      routeCode: route.route_code ?? null,
      startLocation: route.start_location ?? '',
      lastLocation: route.last_location ?? '',
      distance: numberOrNull(route.distance),
      estimatedDuration: numberOrNull(route.estimated_duration),
    },
    driver: {
      id: driver.id ?? raw.driver_id ?? '',
      fullName: driver.full_name ?? '',
      phoneNumber: driver.phone_number ?? '',
      licenseNumber: driver.license_number ?? '',
    },
    vehicle: {
      id: vehicle.id ?? raw.vehicle_id ?? '',
      vehicleNumber: vehicle.vehicle_number ?? '',
      vehicleModel: vehicle.vehicle_model ?? '',
      seatingCapacity: numberOrNull(vehicle.seating_capacity),
    },
    routeStats: {
      totalStops: Number(stats.total_stops) || 0,
      activeSchedules: Number(stats.active_schedules) || 0,
    },
  };
}

export function normalizeScheduleList(response) {
  const data = response?.data ?? {};
  const schedules = Array.isArray(data.schedules) ? data.schedules.map(normalizeSchedule) : [];
  return {
    route: data.route ?? schedules[0]?.route ?? null,
    schedules,
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

function normalizeStopTiming(item = {}) {
  const stop = item.stop ?? {};
  const estimatedArrivalTime = item.estimated_arrival_time ?? '';
  return {
    id: item.id ?? '',
    stopId: item.stop_id ?? stop.id ?? '',
    estimatedArrivalTime,
    estimatedArrivalTimeLabel: formatScheduleTime(estimatedArrivalTime),
    status: item.status ?? null,
    stop: {
      id: stop.id ?? item.stop_id ?? '',
      name: stop.name ?? '',
      landmark: stop.landmark ?? '',
      zone: stop.zone ?? '',
    },
  };
}

export function normalizeScheduleDetail(response) {
  const raw = response?.data?.schedule ?? response?.data ?? response ?? {};
  const rawTimings = Array.isArray(raw.stopTimings)
    ? raw.stopTimings
    : Array.isArray(raw.stop_timings)
      ? raw.stop_timings
      : [];

  return {
    ...normalizeSchedule(raw),
    stopTimings: rawTimings.map(normalizeStopTiming),
  };
}

function parseScheduleDate(value) {
  if (!value) return null;
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const parsed = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatScheduleDate(value, pattern = 'dd MMM yyyy') {
  const parsed = parseScheduleDate(value);
  return parsed ? format(parsed, pattern) : value ? String(value) : 'N/A';
}

export function normalizeBookingStat(raw = {}) {
  const date = raw.date ?? '';
  const totalSeatingCapacity = numberOrNull(raw.total_seating_capacity) ?? 0;
  const totalBookings = numberOrNull(raw.total_bookings) ?? 0;

  return {
    id: raw.id ?? `${raw.schedule_id ?? 'stat'}-${date}`,
    scheduleId: raw.schedule_id ?? '',
    date,
    dateLabel: formatScheduleDate(date, 'dd MMM yyyy'),
    dayLabel: formatScheduleDate(date, 'EEEE'),
    totalSeatingCapacity,
    totalBookings,
    availableSeats: Math.max(0, totalSeatingCapacity - totalBookings),
    vehicleAvailabilityStatus: raw.vehicle_availability_status || 'N/A',
    vehicleId: raw.vehicle_id ?? null,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeBookingStatsList(response) {
  const rawList = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.data?.stats)
      ? response.data.stats
      : Array.isArray(response?.data?.items)
        ? response.data.items
        : [];

  return {
    stats: rawList.map(normalizeBookingStat),
    message: response?.message ?? '',
  };
}

export function normalizeBookingUser(raw = {}) {
  return {
    id: raw.booking_id ? `${raw.booking_id}-${raw.user_id ?? ''}` : raw.user_id ?? '',
    bookingId: raw.booking_id ? String(raw.booking_id) : 'N/A',
    userId: raw.user_id ?? '',
    name: raw.name ?? '',
    phoneNumber: raw.phone_number ?? '',
    status: raw.status || 'N/A',
    pickupStop: raw.pickup_stop ?? '',
    dropStop: raw.drop_stop ?? '',
  };
}

export function normalizeBookingUsersResponse(response) {
  const data = response?.data ?? {};
  const bookings = Array.isArray(data.bookings) ? data.bookings.map(normalizeBookingUser) : [];
  return {
    scheduleId: data.schedule_id ?? '',
    date: data.date ?? '',
    dateLabel: formatScheduleDate(data.date, 'dd MMM yyyy'),
    totalUsers: numberOrNull(data.total_users) ?? bookings.length,
    bookings,
  };
}
