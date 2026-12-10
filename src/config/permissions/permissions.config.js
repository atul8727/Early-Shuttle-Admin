export const PERMISSIONS = {
  PRE_BOOKING_CREATE: 'prebooking:create',
  CREDIT_RIDE_ASSIGN: 'credit_ride:assign',
  FREE_RIDE_ASSIGN: 'free_ride:assign',
  USER_PASS_UPDATE: 'user_pass:update',
  SCHEDULE_UPDATE: 'schedule:update',
};

export const HIDDEN_PERMISSION_KEYS = new Set(['pass_booking:create']);

const KNOWN_PERMISSION_LABELS = {
  [PERMISSIONS.PRE_BOOKING_CREATE]: 'Pre-Booking – Create',
  [PERMISSIONS.CREDIT_RIDE_ASSIGN]: 'Credit Ride – Assign',
  [PERMISSIONS.FREE_RIDE_ASSIGN]: 'Free Ride – Assign',
  [PERMISSIONS.USER_PASS_UPDATE]: 'Purchased Pass – Update',
  [PERMISSIONS.SCHEDULE_UPDATE]: 'Schedule – Update',
};

function toTitleWords(segment) {
  return String(segment)
    .trim()
    .split(/[_-]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/** Formats any permission key (known or newly added by backend) into a readable label. */
export function formatPermissionLabel(key) {
  if (!key || typeof key !== 'string') return 'Unknown Permission';
  const normalized = key.trim();
  if (KNOWN_PERMISSION_LABELS[normalized]) return KNOWN_PERMISSION_LABELS[normalized];

  const parts = normalized.split(':').filter(Boolean);
  if (parts.length === 0) return normalized;
  return parts.map(toTitleWords).join(' – ');
}
