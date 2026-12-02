import { ApiError } from '@/services/api/apiError';

const num = (value) => Number(value) || 0;

/**
 * Turns the API response into the shape the UI uses (camelCase, numbers, defaults of 0).
 * The analytics body is { user, booking, earnings, pass }. It is read from the top level, and also from
 * `data` in case the backend wraps it like its other endpoints.
 */
export function normalizeAnalytics(response) {
  const raw = response?.user || response?.booking ? response : (response?.data ?? {});

  if (!raw.user && !raw.booking && !raw.earnings && !raw.pass) {
    throw new ApiError('The dashboard response was not in the expected format.');
  }

  const group = (g) => ({
    total: num(g?.total_users),
    active: num(g?.active_users),
    inactive: num(g?.inactive_users),
  });

  return {
    users: {
      total: num(raw.user?.total_users),
      corporate: group(raw.user?.corporate),
      individual: group(raw.user?.individual),
    },
    bookings: {
      total: num(raw.booking?.total_bookings),
      actual: num(raw.booking?.actual_bookings),
      cancelled: num(raw.booking?.cancelled_bookings),
      rescheduled: num(raw.booking?.rescheduled_bookings),
    },
    earnings: {
      total: num(raw.earnings?.total_earnings),
      singleTicket: num(raw.earnings?.single_ticket_purchase),
      pass: num(raw.earnings?.pass_purchase),
    },
    passes: {
      total: num(raw.pass?.total_passes),
      active: num(raw.pass?.active_passes),
      expired: num(raw.pass?.expired_passes),
      expiringToday: num(raw.pass?.expiring_today),
    },
  };
}

/** All zeros. Shown behind the loading skeleton before the first response arrives. */
export const EMPTY_ANALYTICS = normalizeAnalytics({ user: {}, booking: {} });