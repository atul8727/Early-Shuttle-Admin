import { ApiError } from '@/services/api/apiError';

const num = (value) => {
  if (value === null || value === undefined || value === '') return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

/**
 * Turns the API response into the shape the UI uses (camelCase, numbers, defaults of 0).
 * Supports both top-level { user, booking, earnings, pass } and { data: { ... } } wrapper.
 */
export function normalizeAnalytics(response) {
  const raw =
    response?.user || response?.booking || response?.earnings || response?.pass
      ? response
      : (response?.data ?? {});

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
      todayRegistered: num(raw.user?.today_registered_users),
      active: num(raw.user?.active_users),
      nonActive: num(raw.user?.non_active_users),
      corporate: group(raw.user?.corporate),
      individual: group(raw.user?.individual),
    },
    bookings: {
      total: num(raw.booking?.total_bookings),
      today: num(raw.booking?.today_bookings),
      thisWeek: num(raw.booking?.this_week_bookings),
      thisMonth: num(raw.booking?.this_month_bookings),
      actual: num(raw.booking?.actual_bookings),
      cancelled: num(raw.booking?.cancelled_bookings),
      rescheduled: num(raw.booking?.rescheduled_bookings),
    },
    earnings: {
      total: num(raw.earnings?.total_earnings),
      totalRefund: num(raw.earnings?.total_refund),
      today: num(raw.earnings?.today_earnings),
      todayRefund: num(raw.earnings?.today_refund),
      thisWeek: num(raw.earnings?.this_week_earnings),
      thisWeekRefund: num(raw.earnings?.this_week_refund),
      thisMonth: num(raw.earnings?.this_month_earnings),
      thisMonthRefund: num(raw.earnings?.this_month_refund),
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

/**
 * Normalizes GET /admin/dashboard/users/active and /non-active responses.
 * Supports both raw { users, pagination } and { data: { users, pagination } } wrapper.
 */
export function normalizeUserList(response) {
  const raw = Array.isArray(response?.users)
    ? response
    : Array.isArray(response?.data?.users)
      ? response.data
      : (response?.data ?? response ?? {});

  const rawUsers = Array.isArray(raw.users) ? raw.users : [];
  const rawPagination = raw.pagination ?? {};

  const page = Math.max(1, Number(rawPagination.page) || 1);
  const limit = Math.max(1, Number(rawPagination.limit) || 10);
  const total = Math.max(0, Number(rawPagination.total) || 0);
  const totalPages =
    rawPagination.total_pages !== undefined && rawPagination.total_pages !== null
      ? Math.max(0, Number(rawPagination.total_pages) || 0)
      : total > 0
        ? Math.ceil(total / limit)
        : 0;

  return {
    users: rawUsers.map((item) => ({
      id: item?.id ?? '',
      name: item?.name ?? '',
      phoneNumber: item?.phone_number ?? '',
      email: item?.email ?? null,
      registeredAt: item?.registered_at ?? null,
      lastRideAt: item?.last_ride_at ?? null,
      totalRides: num(item?.total_rides),
    })),
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
    },
  };
}
