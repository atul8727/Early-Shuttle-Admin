const CLICK_TYPE_LABELS = {
  NONE: 'None',
  INTERNAL: 'Internal',
  EXTERNAL: 'External',
};

export function normalizeBanner(raw = {}) {
  const clickType = String(raw.click_type || 'NONE').toUpperCase();
  const sortOrder =
    raw.sort_order !== undefined && raw.sort_order !== null && raw.sort_order !== ''
      ? Number(raw.sort_order)
      : null;

  return {
    id: raw.id ?? '',
    title: raw.title ?? '',
    imageUrl: raw.image_url ?? '',
    sortOrder: Number.isNaN(sortOrder) ? null : sortOrder,
    clickType,
    clickTypeLabel: CLICK_TYPE_LABELS[clickType] ?? clickType,
    screen: raw.screen ?? '',
    targetId: raw.target_id ?? '',
    externalUrl: raw.external_url ?? '',
    isActive: Boolean(raw.is_active),
  };
}

export function normalizeBannerList(response) {
  const rawList = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.data?.banners)
      ? response.data.banners
      : [];

  return rawList.map(normalizeBanner);
}
