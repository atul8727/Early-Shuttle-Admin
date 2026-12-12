export const PRE_BOOKING_ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];
export const PRE_BOOKING_ACCEPT_ATTR = '.csv,.xlsx,.xls';
export const PRE_BOOKING_MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
export const PRE_BOOKING_PAGE_SIZE = 10;

export const PRE_BOOKING_RESULT_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Results' },
  { value: 'SUCCESS', label: 'Success Only' },
  { value: 'FAILED', label: 'Failed Only' },
];

export const FREE_RIDE_TABS = {
  manual: 'manual',
  bulk: 'bulk',
  history: 'history',
};

export const FREE_RIDE_HISTORY_PAGE_SIZE = 10;

// Confirm with backend: ASSIGNED and USED are seen in responses; EXPIRED is inferred from summary.total_expired.
export const FREE_RIDE_HISTORY_ACTIONS = [
  { value: 'ASSIGNED', label: 'Assigned' },
  { value: 'USED', label: 'Used' },
  { value: 'EXPIRED', label: 'Expired' },
];

// Confirm with backend if additional sources beyond ADMIN are introduced.
export const FREE_RIDE_HISTORY_SOURCES = [{ value: 'ADMIN', label: 'Admin' }];

export const FREE_RIDE_ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];
export const FREE_RIDE_ACCEPT_ATTR = '.csv,.xlsx,.xls';
export const FREE_RIDE_MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const FREE_RIDE_PAGE_SIZE = 10;

export const FREE_RIDE_TEMPLATE_CSV = [
  'user_id,quantity,expires_at,reason',
  '590f50e7dd59b4a004600222,5,2026-12-31,Admin bonus',
  '590f50e7dd59b4a004600223,3,2027-01-31,Promotional offer',
  '590f50e7dd59b4a004600224,10,,Customer reward',
].join('\r\n');

export const CREDIT_RIDE_TABS = {
  manual: 'manual',
  bulk: 'bulk',
};

export const CREDIT_RIDE_ALLOWED_EXTENSIONS = ['.csv'];
export const CREDIT_RIDE_ACCEPT_ATTR = '.csv';
export const CREDIT_RIDE_MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB
export const CREDIT_RIDE_PAGE_SIZE = 10;

export const CREDIT_RIDE_CSV_EXAMPLE = [
  'employee_phone,booking_id',
  '9876543210,100042',
  '9876543211,101109',
  '9876543212,101162',
].join('\n');
