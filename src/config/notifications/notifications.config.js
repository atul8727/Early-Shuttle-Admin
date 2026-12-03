export const NOTIFICATION_MODES = {
  specificUser: 'SPECIFIC_USER',
  csvUsers: 'CSV_USERS',
  allUsers: 'ALL_USERS',
};

export const NOTIFICATION_SEND_TO_OPTIONS = [
  { value: NOTIFICATION_MODES.specificUser, label: 'Specific User' },
  { value: NOTIFICATION_MODES.csvUsers, label: 'CSV Users' },
  { value: NOTIFICATION_MODES.allUsers, label: 'All Users' },
];

export const NOTIFICATION_TYPES = [
  'TRIP_UPDATED',
  'SLOT_ADDED',
  'ROUTE_ADDED',
  'VEHICLE_REACHING',
  'VEHICLE_REACHED',
  'PASS_EXPIRED',
  'PASS_RENEWAL',
  'TRIP_FILLING_FAST',
  'TRIP_CANCELLED',
  'CUSTOM',
];

export const NOTIFICATION_TEMPLATES = [
  {
    value: 'TRIP_UPDATED',
    label: 'Trip Updated',
    title: 'Trip Timing Updated',
    body: 'Your upcoming shuttle trip timing has been updated. Please check the EarlyShuttle app for the latest schedule.',
  },
  {
    value: 'SLOT_ADDED',
    label: 'Slot Added',
    title: 'New Shuttle Slot Added',
    body: 'A new shuttle departure slot has been added on your route. Book your preferred seat in the app.',
  },
  {
    value: 'ROUTE_ADDED',
    label: 'Route Added',
    title: 'New Route Launched',
    body: 'We have launched a new shuttle route! Explore the stops and timings directly in the EarlyShuttle app.',
  },
  {
    value: 'VEHICLE_REACHING',
    label: 'Vehicle Reaching',
    title: 'Shuttle Reaching Soon',
    body: 'Your EarlyShuttle vehicle is approaching your pickup stop. Please be ready at the boarding point.',
  },
  {
    value: 'VEHICLE_REACHED',
    label: 'Vehicle Reached',
    title: 'Shuttle Arrived at Stop',
    body: 'Your EarlyShuttle vehicle has reached your pickup stop. Please board the shuttle now.',
  },
  {
    value: 'PASS_EXPIRED',
    label: 'Pass Expired',
    title: 'Your Shuttle Pass Has Expired',
    body: 'Your EarlyShuttle pass has expired. Renew your pass in the app to continue riding seamlessly.',
  },
  {
    value: 'PASS_RENEWAL',
    label: 'Pass Renewal Reminder',
    title: 'Renew Your Shuttle Pass',
    body: 'Your EarlyShuttle pass is expiring soon. Renew now to avoid any interruption in your daily commute.',
  },
  {
    value: 'TRIP_FILLING_FAST',
    label: 'Trip Filling Fast',
    title: 'Seats Filling Fast',
    body: 'Only a few seats are left on your usual shuttle trip. Book early to reserve your seat.',
  },
  {
    value: 'TRIP_CANCELLED',
    label: 'Trip Cancelled',
    title: 'Shuttle Trip Cancelled',
    body: 'Your scheduled shuttle trip has been cancelled due to operational reasons. Please check alternate slots in the app.',
  },
  {
    value: 'CUSTOM',
    label: 'Custom Notification',
    title: '',
    body: '',
  },
];
