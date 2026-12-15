export const SCHEDULE_PAGE_SIZE = 10;

export const BOOKING_DATE_QUERY_PARAMS = {
  from: 'from',
  to: 'to',
};

export const BOOKING_STATS_CLIENT_FILTERS = true;

export const BOOKING_STATS_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'COMPLETED', label: 'Completed' },
];

export const SCHEDULE_STATUS_OPTIONS = [
  { value: 'ALL', label: 'All Status' },
  { value: 'true', label: 'Active' },
  { value: 'false', label: 'Inactive' },
];

export const SCHEDULE_DAYS = ['MON', 'TUE', 'WED', 'THUR', 'FRI', 'SAT', 'SUN'];

export const SCHEDULE_DAY_LABELS = {
  MON: 'Monday',
  TUE: 'Tuesday',
  WED: 'Wednesday',
  THUR: 'Thursday',
  FRI: 'Friday',
  SAT: 'Saturday',
  SUN: 'Sunday',
};

export const SCHEDULE_TYPE_OPTIONS = [
  { value: 'FORWARD', label: 'Forward' },
  { value: 'REVERSE', label: 'Reverse' },
];

export const OPERATING_DAY_OPTIONS = [
  { value: 'ALL', label: 'All Days' },
  { value: 'MON', label: 'Monday (MON)' },
  { value: 'TUE', label: 'Tuesday (TUE)' },
  { value: 'WED', label: 'Wednesday (WED)' },
  { value: 'THUR', label: 'Thursday (THUR)' },
  { value: 'FRI', label: 'Friday (FRI)' },
  { value: 'SAT', label: 'Saturday (SAT)' },
  { value: 'SUN', label: 'Sunday (SUN)' },
];
