const number = (value) => Number(value) || 0;

export function normalizeUser(raw = {}) {
  const organization = raw.organization_details ?? {};
  return {
    id: raw.id ?? '',
    name: raw.name ?? '',
    email: raw.email ?? '',
    corporateEmail: raw.corporate_email ?? '',
    phoneNumber: raw.phone_number ?? '',
    accountStatus: raw.account_status ?? 'INACTIVE',
    userType: raw.user_type || 'N/A',
    organizationName: organization?.name || raw.organization_name || 'N/A',
    totalRides: number(raw.total_rides),
    totalSpent: raw.total_spent ?? 0,
    totalSpentFormatted: raw.total_spent_formatted,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
    isOnline: Boolean(raw.is_online),
    lastActiveAt: raw.last_active_at ?? null,
  };
}

export function normalizeUserList(response) {
  const data = response?.data ?? {};
  return {
    users: Array.isArray(data.users) ? data.users.map(normalizeUser) : [],
    analytics: data.analytics ?? {},
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizeUserDetail(response) {
  return normalizeUser(response?.data ?? response ?? {});
}
