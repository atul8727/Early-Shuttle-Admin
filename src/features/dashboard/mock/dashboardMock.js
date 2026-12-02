/**
 * SAMPLE DATA ONLY. Nothing here comes from the backend.
 * It exists to show the layout and the reusable components. The real dashboard will load
 * /admin/dashboard/analytics when we build that module.
 */
export const sampleStats = [
  { id: 'riders', label: 'Active riders', value: '1,284', hint: 'Sample value' },
  { id: 'trips', label: 'Trips today', value: '96', hint: 'Sample value' },
  { id: 'bookings', label: 'Bookings this week', value: '742', hint: 'Sample value' },
  { id: 'vehicles', label: 'Vehicles on road', value: '38', hint: 'Sample value' },
];

export const sampleWeekly = [
  { label: 'Mon', value: 62 },
  { label: 'Tue', value: 78 },
  { label: 'Wed', value: 71 },
  { label: 'Thu', value: 94 },
  { label: 'Fri', value: 88 },
  { label: 'Sat', value: 45 },
  { label: 'Sun', value: 30 },
];

export const sampleActivity = [
  { id: 1, title: 'New booking received', detail: 'Sample entry', time: '2 min ago' },
  { id: 2, title: 'Trip completed', detail: 'Sample entry', time: '18 min ago' },
  { id: 3, title: 'Pass purchased', detail: 'Sample entry', time: '1 hr ago' },
  { id: 4, title: 'Driver checked in', detail: 'Sample entry', time: '3 hrs ago' },
];

export const sampleRecords = [
  { id: 'S-1001', rider: 'Sample rider A', route: 'Route 1', status: 'confirmed' },
  { id: 'S-1002', rider: 'Sample rider B', route: 'Route 2', status: 'pending' },
  { id: 'S-1003', rider: 'Sample rider C', route: 'Route 1', status: 'completed' },
  { id: 'S-1004', rider: 'Sample rider D', route: 'Route 3', status: 'cancelled' },
  { id: 'S-1005', rider: 'Sample rider E', route: 'Route 2', status: 'confirmed' },
];
