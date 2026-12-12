import { format } from 'date-fns';
import { FREE_RIDE_TEMPLATE_CSV } from '@/config/bulkBooking/bulkBooking.config';

function toText(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function toNumberOrNull(value) {
  if (value === null || value === undefined || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseFareAmount(value) {
  if (value === null || value === undefined || value === '') return null;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : String(value);
}

function escapeCsvCell(value) {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function buildCsvBlob(headers, rows) {
  const lines = [headers.join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
}

export function normalizePreBookingResultRow(raw = {}, index = 0) {
  const status = raw.status ? String(raw.status) : 'UNKNOWN';
  const isSuccess = status.toUpperCase() === 'SUCCESS';
  const rowNumber = raw.row ?? index + 1;

  return {
    id: `${rowNumber}-${raw.booking_id ?? raw.ride_id ?? raw.user_id ?? index}`,
    row: rowNumber,
    userId: toText(raw.user_id),
    scheduleMasterId: toText(raw.schedule_master_id),
    pickupStopId: toText(raw.pickup_stop_id),
    dropStopId: toText(raw.drop_stop_id),
    rideDate: toText(raw.ride_date),
    fareAmount: parseFareAmount(raw.fare_amount),
    rawFareAmount: raw.fare_amount ?? '',
    status,
    isSuccess,
    rideId: toText(raw.ride_id),
    bookingId: toText(raw.booking_id),
    message: toText(raw.message),
  };
}

export function normalizePreBookingResponse(response) {
  const data = response?.data ?? {};
  const results = Array.isArray(data.results)
    ? data.results.map((item, idx) => normalizePreBookingResultRow(item, idx))
    : [];

  const successfulCount = results.filter((item) => item.isSuccess).length;
  const failedCount = results.length - successfulCount;

  return {
    message: response?.message || 'Bulk pre-booking processed successfully.',
    total: toNumberOrNull(data.total) ?? results.length,
    successful: toNumberOrNull(data.successful) ?? successfulCount,
    failed: toNumberOrNull(data.failed) ?? failedCount,
    results,
  };
}

export function buildPreBookingResultsCsv(results = []) {
  const headers = [
    'row',
    'user_id',
    'schedule_master_id',
    'pickup_stop_id',
    'drop_stop_id',
    'ride_date',
    'fare_amount',
    'status',
    'ride_id',
    'booking_id',
    'message',
  ];

  const rows = results.map((item) => [
    item.row,
    item.userId,
    item.scheduleMasterId,
    item.pickupStopId,
    item.dropStopId,
    item.rideDate,
    item.rawFareAmount,
    item.status,
    item.rideId,
    item.bookingId,
    item.message,
  ]);

  return buildCsvBlob(headers, rows);
}

export function getPreBookingResultsFilename() {
  return `booking-results-${format(new Date(), 'yyyy-MM-dd')}.csv`;
}

export function normalizeManualFreeRideResponse(response) {
  const data = response?.data ?? {};
  return {
    message: response?.message || 'Free rides assigned successfully.',
    userId: toText(data.user_id),
    phoneNumber: toText(data.phone_number),
    name: toText(data.name),
    quantity: toNumberOrNull(data.quantity),
    expiresAt: data.expires_at ? toText(data.expires_at) : null,
    assignmentId: toText(data.assignment_id),
    totalRidesAssigned: toNumberOrNull(data.total_rides_assigned),
    status: toText(data.status),
  };
}

export function normalizeBulkFreeRideResultRow(raw = {}, index = 0) {
  const status = raw.status ? String(raw.status) : 'UNKNOWN';
  const isSuccess = status.toUpperCase() === 'SUCCESS';
  const rowNumber = raw.row ?? index + 1;

  return {
    id: `${rowNumber}-${raw.user_id ?? index}`,
    row: rowNumber,
    userId: toText(raw.user_id),
    quantity: toNumberOrNull(raw.quantity),
    status,
    isSuccess,
    message: toText(raw.message),
  };
}

export function normalizeBulkFreeRideResponse(response) {
  const data = response?.data ?? {};
  const results = Array.isArray(data.results)
    ? data.results.map((item, idx) => normalizeBulkFreeRideResultRow(item, idx))
    : [];

  const successfulCount = results.filter((item) => item.isSuccess).length;
  const failedCount = results.length - successfulCount;

  return {
    message: response?.message || 'Free ride file processed successfully.',
    total: toNumberOrNull(data.total) ?? results.length,
    successful: toNumberOrNull(data.successful) ?? successfulCount,
    failed: toNumberOrNull(data.failed) ?? failedCount,
    totalFreeRidesAssigned: toNumberOrNull(data.total_free_rides_assigned) ?? 0,
    results,
  };
}

export function buildFreeRideResultsCsv(results = []) {
  const headers = ['row', 'user_id', 'quantity', 'status', 'message'];
  const rows = results.map((item) => [
    item.row,
    item.userId,
    item.quantity ?? '',
    item.status,
    item.message,
  ]);
  return buildCsvBlob(headers, rows);
}

export function getFreeRideResultsFilename() {
  return `free-ride-results-${format(new Date(), 'yyyy-MM-dd')}.csv`;
}

export function buildFreeRideTemplateCsvBlob() {
  return new Blob([FREE_RIDE_TEMPLATE_CSV], { type: 'text/csv;charset=utf-8;' });
}

export function normalizeFreeRideHistory(response) {
  const raw =
    response?.logs || response?.summary || response?.pagination
      ? response
      : (response?.data ?? response ?? {});

  const rawSummary = raw?.summary ?? {};
  const rawLogs = Array.isArray(raw?.logs) ? raw.logs : [];
  const rawPagination = raw?.pagination ?? {};

  const page = Math.max(1, Number(rawPagination.page) || 1);
  const limit = Math.max(1, Number(rawPagination.limit) || 10);
  const total = Math.max(0, Number(rawPagination.total) || 0);
  const totalPages =
    rawPagination.total_pages !== undefined && rawPagination.total_pages !== null
      ? Math.max(1, Number(rawPagination.total_pages) || 1)
      : total > 0
        ? Math.ceil(total / limit)
        : 1;

  return {
    summary: {
      totalAssigned: toNumberOrNull(rawSummary.total_assigned) ?? 0,
      totalUsed: toNumberOrNull(rawSummary.total_used) ?? 0,
      totalExpired: toNumberOrNull(rawSummary.total_expired) ?? 0,
    },
    logs: rawLogs.map((item, index) => ({
      id: toText(item?.id) || `log-${index}`,
      userId: toText(item?.user_id),
      userName: toText(item?.user_name),
      phoneNumber: toText(item?.phone_number),
      email: item?.email ? toText(item.email) : null,
      action: toText(item?.action).toUpperCase(),
      quantity: toNumberOrNull(item?.quantity) ?? 0,
      remainingQuantity: toNumberOrNull(item?.remaining_quantity) ?? 0,
      source: toText(item?.source),
      reason: item?.reason ? toText(item.reason) : null,
      bookingId: item?.booking_id ? toText(item.booking_id) : null,
      assignmentId: item?.assignment_id ? toText(item.assignment_id) : null,
      expiresAt: item?.expires_at ? toText(item.expires_at) : null,
      assignedBy: item?.assigned_by ? toText(item.assigned_by) : null,
      assignedByName: item?.assigned_by_name ? toText(item.assigned_by_name) : null,
      createdAt: item?.created_at ? toText(item.created_at) : null,
    })),
    pagination: {
      page,
      limit,
      total,
      total_pages: totalPages,
    },
  };
}

export function normalizeManualCreditRideResponse(response) {
  const data = response?.data ?? {};
  return {
    message: response?.message || 'Credit ride assigned successfully.',
    id: toText(data.id),
    rideId: toText(data.ride_id),
    bookingId: toText(data.booking_id),
    userId: toText(data.user_id),
    validUntil: toText(data.valid_until) || '7 days',
    status: toText(data.status),
    detailMessage: toText(data.message),
  };
}

export function normalizeBulkCreditRideResultRow(raw = {}, index = 0) {
  const status = raw.status ? String(raw.status) : 'UNKNOWN';
  const isSuccess = status.toUpperCase() === 'SUCCESS';
  const rowNumber = raw.row ?? index + 1;

  return {
    id: `${rowNumber}-${raw.booking_id ?? raw.credit_ride_id ?? raw.employee_phone ?? index}`,
    row: rowNumber,
    employeePhone: toText(raw.employee_phone),
    bookingId: toText(raw.booking_id),
    status,
    isSuccess,
    rideId: toText(raw.ride_id),
    creditRideId: toText(raw.credit_ride_id),
    message: toText(raw.message),
  };
}

export function normalizeBulkCreditRideResponse(response) {
  const data = response?.data ?? {};
  const results = Array.isArray(data.results)
    ? data.results.map((item, idx) => normalizeBulkCreditRideResultRow(item, idx))
    : [];

  const successfulCount = results.filter((item) => item.isSuccess).length;
  const failedCount = results.length - successfulCount;

  return {
    message: response?.message || 'Credit ride file processed successfully.',
    total: toNumberOrNull(data.total) ?? results.length,
    successful: toNumberOrNull(data.successful) ?? successfulCount,
    failed: toNumberOrNull(data.failed) ?? failedCount,
    results,
  };
}

export function buildCreditRideResultsCsv(results = []) {
  const headers = [
    'row',
    'employee_phone',
    'booking_id',
    'status',
    'ride_id',
    'credit_ride_id',
    'message',
  ];
  const rows = results.map((item) => [
    item.row,
    item.employeePhone,
    item.bookingId,
    item.status,
    item.rideId,
    item.creditRideId,
    item.message,
  ]);
  return buildCsvBlob(headers, rows);
}

export function getCreditRideResultsFilename() {
  return `credit-ride-results-${format(new Date(), 'yyyy-MM-dd')}.csv`;
}
