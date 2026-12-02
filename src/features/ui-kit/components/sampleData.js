/** Sample rows for the UI Kit table demo. Not backend data. */
export const sampleRows = [
  { id: 'S-1001', rider: 'Sample rider A', route: 'Route 1', status: 'confirmed' },
  { id: 'S-1002', rider: 'Sample rider B', route: 'Route 2', status: 'pending' },
  { id: 'S-1003', rider: 'Sample rider C', route: 'Route 1', status: 'completed' },
  { id: 'S-1004', rider: 'Sample rider D', route: 'Route 3', status: 'cancelled' },
  { id: 'S-1005', rider: 'Sample rider E', route: 'Route 2', status: 'confirmed' },
  { id: 'S-1006', rider: 'Sample rider F', route: 'Route 4', status: 'pending' },
  { id: 'S-1007', rider: 'Sample rider G', route: 'Route 1', status: 'completed' },
  { id: 'S-1008', rider: 'Sample rider H', route: 'Route 3', status: 'expired' },
  { id: 'S-1009', rider: 'Sample rider I', route: 'Route 2', status: 'confirmed' },
];

export const statusOptions = [
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'expired', label: 'Expired' },
];
