import { format } from 'date-fns';

export function formatHolidayDate(value) {
  if (!value) return 'N/A';
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  const parsed = match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : new Date(value);
  return Number.isNaN(parsed.getTime()) ? String(value) : format(parsed, 'dd MMM yyyy');
}

export function normalizeHoliday(raw = {}) {
  const holidayDate = raw.holiday_date ?? '';
  return {
    id: raw.id ?? '',
    holidayName: raw.holiday_name ?? '',
    holidayDate,
    holidayDateLabel: formatHolidayDate(holidayDate),
    isActive: Boolean(raw.is_active),
    createdAt: raw.created_at ?? raw.createdAt ?? null,
    updatedAt: raw.updated_at ?? raw.updatedAt ?? null,
  };
}

export function normalizeHolidayList(response) {
  const rawList = Array.isArray(response?.data)
    ? response.data
    : Array.isArray(response?.data?.holidays)
      ? response.data.holidays
      : Array.isArray(response?.data?.data)
        ? response.data.data
        : [];

  const rawPagination = response?.pagination ?? response?.data?.pagination ?? {};
  const totalItems = Number(
    rawPagination.total ?? rawPagination.totalItems ?? rawPagination.total_items ?? rawList.length,
  );
  const totalPages = Math.max(
    1,
    Number(rawPagination.totalPages ?? rawPagination.total_pages) || 1,
  );
  const currentPage = Number(rawPagination.currentPage ?? rawPagination.current_page) || 1;

  return {
    holidays: rawList.map(normalizeHoliday),
    pagination: {
      current_page: currentPage,
      total_pages: totalPages,
      total_items: totalItems,
    },
  };
}
