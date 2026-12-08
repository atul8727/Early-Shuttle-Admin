const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
};

const toBoolean = (value) => {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.trim().toLowerCase();
    if (lower === 'true' || lower === '1') return true;
    if (lower === 'false' || lower === '0' || lower === '') return false;
  }
  return Boolean(value);
};

function normalizePagination(pagination = {}) {
  return {
    current_page: Number(pagination.currentPage ?? pagination.current_page) || 1,
    total_pages: Number(pagination.totalPages ?? pagination.total_pages) || 1,
    total_items: Number(pagination.totalItems ?? pagination.total_items) || 0,
    has_next_page: Boolean(pagination.hasNextPage ?? pagination.has_next_page),
    has_prev_page: Boolean(pagination.hasPrevPage ?? pagination.has_prev_page),
  };
}

function normalizePassRoute(route = {}) {
  return {
    id: route.id ?? '',
    name: route.name ?? '',
    routeCode: route.route_code ?? null,
    startLocation: route.start_location ?? '',
    lastLocation: route.last_location ?? '',
    distance: numberOrNull(route.distance),
    estimatedDuration: numberOrNull(route.estimated_duration),
    isActive: route.is_active !== undefined ? Boolean(route.is_active) : true,
  };
}

export function normalizePass(raw = {}) {
  const routes = Array.isArray(raw.routes) ? raw.routes.map(normalizePassRoute) : [];
  return {
    id: raw.id ?? '',
    passNumber: raw.pass_number !== undefined && raw.pass_number !== null ? String(raw.pass_number) : '',
    name: raw.name ?? '',
    price: numberOrNull(raw.price),
    duration: raw.duration ?? '',
    pricePerRide: numberOrNull(raw.price_per_ride),
    rides: numberOrNull(raw.rides),
    carryForwardEnabled: Boolean(raw.carry_forward_enabled),
    isActive: Boolean(raw.is_active),
    validityPeriod: numberOrNull(raw.validity_period),
    customPassTypeId: raw.custom_pass_type_id ?? '',
    createdAt: raw.created_at ?? raw.createdAt ?? null,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? null,
    routes,
  };
}

export function normalizePassList(response) {
  const data = response?.data ?? {};
  const list = Array.isArray(data.pass)
    ? data.pass
    : Array.isArray(data.passes)
      ? data.passes
      : [];
  return {
    passes: list.map(normalizePass),
    pagination: normalizePagination(data.pagination),
  };
}

export function normalizePassDetail(response) {
  const raw = response?.data?.pass ?? response?.data ?? response ?? {};
  return normalizePass(raw);
}

export function normalizeCustomPassType(raw = {}) {
  return {
    id: raw.id ?? '',
    number: raw.custom_pass_type_number ?? null,
    name: raw.name ?? '',
    validityPeriod: numberOrNull(raw.validity_period),
    rides: numberOrNull(raw.rides),
    carryForwardEnabled: Boolean(raw.carry_forward_enabled),
    isActive: Boolean(raw.is_active),
  };
}

export function normalizeCustomPassTypesList(response) {
  const data = response?.data ?? {};
  const list = Array.isArray(data.customPassTypes)
    ? data.customPassTypes
    : Array.isArray(data.custom_pass_types)
      ? data.custom_pass_types
      : [];
  return {
    customPassTypes: list.map(normalizeCustomPassType),
    pagination: normalizePagination(data.pagination),
  };
}

export function normalizePurchasedPass(raw = {}) {
  const user = raw.user ?? {};
  const pass = raw.pass ?? {};
  const directRoutes = Array.isArray(raw.routes) ? raw.routes : [];
  const nestedRoutes = Array.isArray(pass.routePasses)
    ? pass.routePasses.map((item) => item.route).filter(Boolean)
    : [];
  const routes = (directRoutes.length > 0 ? directRoutes : nestedRoutes).map(normalizePassRoute);

  return {
    id: raw.id ?? '',
    userPassNumber:
      raw.user_pass_number !== undefined && raw.user_pass_number !== null
        ? String(raw.user_pass_number)
        : 'N/A',
    purchasedAt: raw.purchased_at ?? raw.purchased_date ?? null,
    validFrom: raw.valid_from ?? null,
    validUntil: raw.valid_until ?? raw.expires_at ?? null,
    expiresAt: raw.expires_at ?? raw.valid_until ?? null,
    ridesUsed: Number(raw.rides_used) || 0,
    ridesRemaining: Number(raw.rides_remaining) || 0,
    totalRides: numberOrNull(raw.total_rides),
    carryForwardedRides: Number(raw.carry_forwarded_rides) || 0,
    autoRenewalEnabled: toBoolean(raw.auto_renewal_enabled),
    disabledAt: raw.disabled_at ?? null,
    status: raw.status ?? 'N/A',
    user: {
      id: user.id ?? '',
      name: user.name ?? '',
      email: user.email ?? '',
      phoneNumber: user.phone_number ?? '',
      accountStatus: user.account_status ?? '',
    },
    pass: {
      id: pass.id ?? '',
      name: pass.name ?? '',
      price: numberOrNull(pass.price),
      duration: pass.duration ?? '',
    },
    routes,
  };
}

export function normalizePurchasedPassList(response) {
  const data = response?.data ?? {};
  const list = Array.isArray(data.passes) ? data.passes : [];
  return {
    passes: list.map(normalizePurchasedPass),
    pagination: normalizePagination(data.pagination),
  };
}
