const numberOrNull = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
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

export function normalizeCustomPass(raw = {}) {
  return {
    id: raw.id ?? '',
    customPassTypeNumber:
      raw.custom_pass_type_number !== undefined && raw.custom_pass_type_number !== null
        ? String(raw.custom_pass_type_number)
        : '',
    name: raw.name ?? '',
    validityPeriod: numberOrNull(raw.validity_period),
    rides: numberOrNull(raw.rides),
    carryForwardEnabled: Boolean(raw.carry_forward_enabled),
    isActive: Boolean(raw.is_active),
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeCustomPassList(response) {
  const data = response?.data ?? {};
  const list = Array.isArray(data.customPassTypes)
    ? data.customPassTypes
    : Array.isArray(data.custom_pass_types)
      ? data.custom_pass_types
      : [];
  return {
    customPassTypes: list.map(normalizeCustomPass),
    pagination: normalizePagination(data.pagination),
  };
}

export function normalizeCustomPassDetail(response) {
  const raw = response?.data?.customPassType ?? response?.data ?? response ?? {};
  return normalizeCustomPass(raw);
}
