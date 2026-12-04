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
