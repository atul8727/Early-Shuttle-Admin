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

  const normalizePassBucket = (bucket = {}) => ({
    total: num(bucket?.total),
    active: num(bucket?.active),
    expired: num(bucket?.expired),
    expiredToday: num(bucket?.expired_today),
    expiredThisWeek: num(bucket?.expired_this_week),
    disabled: num(bucket?.disabled),
  });

  const rawPass = raw.pass ?? {};
  const rawPurchased = rawPass.purchased_passes ?? {};
  const hasNestedPassShape = Boolean(
    rawPass.passes || rawPass.custom_passes || rawPass.purchased_passes || rawPass.category_wise,
  );
  const purchasedAll = hasNestedPassShape
    ? normalizePassBucket(rawPurchased.all)
    : {
        total: num(rawPass.total_passes),
        active: num(rawPass.active_passes),
        expired: num(rawPass.expired_passes),
        expiredToday: num(rawPass.expiring_today),
        expiredThisWeek: 0,
        disabled: 0,
      };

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
      catalog: {
        passes: {
          total: num(rawPass.passes?.total),
          active: num(rawPass.passes?.active),
        },
        customPasses: {
          total: num(rawPass.custom_passes?.total),
          active: num(rawPass.custom_passes?.active),
        },
      },
      purchased: {
        all: purchasedAll,
        normal: normalizePassBucket(rawPurchased.normal),
        custom: normalizePassBucket(rawPurchased.custom),
      },
      categoryWise: {
        passes: Array.isArray(rawPass.category_wise?.passes)
          ? rawPass.category_wise.passes.map((item, index) => ({
              id: `${item?.category ?? 'pass'}-${index}`,
              category: item?.category || 'Uncategorized',
              totalPurchases: num(item?.total_purchases),
              totalUsers: num(item?.total_users),
            }))
          : [],
        customPasses: Array.isArray(rawPass.category_wise?.custom_passes)
          ? rawPass.category_wise.custom_passes.map((item, index) => ({
              id: item?.custom_pass_type_id ?? `${item?.category ?? 'custom'}-${index}`,
              category: item?.category || 'Uncategorized',
              totalPurchases: num(item?.total_purchases),
              totalUsers: num(item?.total_users),
            }))
          : [],
      },
    },
  };
}

/** All zeros. Shown behind the loading skeleton before the first response arrives. */
export const EMPTY_ANALYTICS = normalizeAnalytics({ user: {}, booking: {} });

function normalizeDashboardPagination(rawPagination = {}) {
  const page = Math.max(1, Number(rawPagination?.page) || 1);
  const limit = Math.max(1, Number(rawPagination?.limit) || 10);
  const total = Math.max(0, Number(rawPagination?.total) || 0);
  const totalPages =
    rawPagination?.total_pages !== undefined && rawPagination?.total_pages !== null
      ? Math.max(0, Number(rawPagination.total_pages) || 0)
      : total > 0
        ? Math.ceil(total / limit)
        : 0;

  return {
    page,
    limit,
    total,
    total_pages: totalPages,
  };
}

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
    pagination: normalizeDashboardPagination(raw.pagination),
  };
}

/**
 * Normalizes GET /admin/dashboard/passes/expiring-today and /expiring-this-week responses.
 * Supports both raw { passes, pagination } and { data: { passes, pagination } } wrapper.
 */
export function normalizeExpiringPassList(response) {
  const raw = Array.isArray(response?.passes)
    ? response
    : Array.isArray(response?.data?.passes)
      ? response.data
      : (response?.data ?? response ?? {});

  const rawPasses = Array.isArray(raw.passes) ? raw.passes : [];

  return {
    passes: rawPasses.map((item) => ({
      id: item?.user_pass_id ?? item?.id ?? '',
      userPassId: item?.user_pass_id ?? item?.id ?? '',
      userPassNumber: item?.user_pass_number ?? '',
      userId: item?.user_id ?? '',
      name: item?.name ?? '',
      phoneNumber: item?.phone_number ?? '',
      email: item?.email ?? null,
      passId: item?.pass_id ?? '',
      passName: item?.pass_name ?? '',
      duration: item?.duration ?? '',
      isCustom: Boolean(item?.is_custom),
      customPassTypeName: item?.custom_pass_type_name ?? null,
      purchasedAt: item?.purchased_at ?? null,
      validFrom: item?.valid_from ?? null,
      validUntil: item?.valid_until ?? null,
      totalRides: num(item?.total_rides),
      ridesUsed: num(item?.rides_used),
      ridesRemaining: num(item?.rides_remaining),
      amountPaid: num(item?.amount_paid),
      status: item?.status ?? '',
    })),
    pagination: normalizeDashboardPagination(raw.pagination),
  };
}
