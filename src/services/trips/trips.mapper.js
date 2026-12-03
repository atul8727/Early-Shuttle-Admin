import { format } from 'date-fns';
import { formatScheduleTime } from '@/services/scheduleMaster/scheduleMaster.mapper';

function formatTripDate(value) {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : format(parsed, 'dd/MM/yyyy');
}

export function normalizeTrip(raw = {}) {
  const tripId = raw.trip_id ?? raw.id ?? '';
  return {
    id: tripId,
    tripId,
    tripDate: raw.trip_date ?? null,
    tripDateLabel: formatTripDate(raw.trip_date),
    status: raw.status ?? 'N/A',
    routeName: raw.route_name ?? '',
    driverName: raw.driver_name ?? '',
    vehicleNumber: raw.vehicle_number ?? '',
    scheduleStartTime: raw.schedule_start_time ?? '',
    scheduleStartTimeLabel: formatScheduleTime(raw.schedule_start_time),
    plannedStartTime: raw.planned_start_time ?? '',
    plannedStartTimeLabel: formatScheduleTime(raw.planned_start_time),
    plannedEndTime: raw.planned_end_time ?? '',
    plannedEndTimeLabel: formatScheduleTime(raw.planned_end_time),
  };
}

export function normalizeTripsList(response) {
  const data = response?.data ?? {};
  const trips = Array.isArray(data.trips) ? data.trips.map(normalizeTrip) : [];
  return {
    trips,
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}
