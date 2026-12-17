const SCHEDULE_BOOKINGS_BASE = (scheduleId) => `/admin/schedule-master/${scheduleId}`;

/**
 * Backend routes, relative to VITE_API_BASE_URL.
 * Every backend route lives here, grouped by module. A module's service file imports from this object.
 * Wired so far: auth, dashboard.
 */
export const API_ENDPOINTS = {
  auth: {
    login: '/admin/auth/login',
    me: '/admin/auth/me',
    forgotPassword: '/admin/auth/forgot-password',
    savePassword: '/admin/auth/save-password',
  },
  dashboard: {
    analytics: '/admin/dashboard/analytics',
    activeUsers: '/admin/dashboard/users/active',
    nonActiveUsers: '/admin/dashboard/users/non-active',
    todayRegisteredUsers: '/admin/dashboard/users/today-registered',
    exportTodayRegisteredUsers: '/admin/dashboard/users/today-registered/export',
    exportNonActiveUsers: '/admin/dashboard/users/non-active/export',
    expiringTodayPasses: '/admin/dashboard/passes/expiring-today',
    expiringThisWeekPasses: '/admin/dashboard/passes/expiring-this-week',
    exportExpiringTodayPasses: '/admin/dashboard/passes/expiring-today/export',
    exportExpiringThisWeekPasses: '/admin/dashboard/passes/expiring-this-week/export',
  },
  users: {
    list: '/admin/user',
    detail: (userId) => `/admin/user/${userId}`,
    export: '/admin/user/export',
  },
  routes: {
    list: '/admin/route',
    metadata: '/admin/route/metadata',
    export: '/admin/route/export',
    import: '/admin/route/import',
    importSample: '/admin/route/import/sample',
    create: '/admin/route',
    detail: (routeId) => `/admin/route/${routeId}`,
  },
  stops: {
    list: '/admin/stop',
    export: '/admin/stop/export',
    import: '/admin/stop/import',
    importSample: '/admin/stop/import/sample',
    detail: (stopId) => `/admin/stop/${stopId}`,
  },
  vehicles: {
    list: '/admin/vehicle',
    detail: (vehicleId) => `/admin/vehicle/${vehicleId}`,
    export: '/admin/vehicle/export',
  },
  drivers: {
    list: '/admin/driver',
    detail: (driverId) => `/admin/driver/${driverId}`,
    export: '/admin/driver/export',
  },
  corporate: {
    organizations: '/admin/organization',
    organizationDetail: (organizationId) => `/admin/organization/${organizationId}`,
    organizationsExport: '/admin/organization/export',
    organizationEmployees: (organizationId) => `/admin/organization/${organizationId}/employees`,
    employeesExport: (organizationId) => `/admin/organization/${organizationId}/employees/export`,
    employees: '/admin/organization/employee',
    employeeDetail: (employeeId) => `/admin/organization/employee/${employeeId}`,
    employeeBulkOnboard: '/admin/organization/employee/bulk-onboard',
    employeeAssignRoute: '/admin/organization/employee/assign-route',
    employeeAssignPass: '/admin/organization/employee/assign-pass',
    employeeBulkAssignRoute: '/admin/organization/employee/assign-route/bulk',
    employeeBulkAssignPass: '/admin/organization/employee/assign-pass/bulk',
  },
  passes: {
    list: '/admin/pass',
    detail: (passId) => `/admin/pass/${passId}`,
    export: '/admin/pass/export',
    purchased: '/admin/pass/purchased',
    purchasedDetail: (purchasedPassId) => `/admin/pass/purchased/${purchasedPassId}`,
    exportPurchased: '/admin/pass/purchased/export',
  },
  customPasses: {
    list: '/admin/custom-pass',
    detail: (customPassId) => `/admin/custom-pass/${customPassId}`,
  },
  schedules: {
    list: '/admin/schedule-master',
    detail: (scheduleId) => `/admin/schedule-master/${scheduleId}`,
    bookingStats: (scheduleId) => `${SCHEDULE_BOOKINGS_BASE(scheduleId)}/booking-stats`,
    bookingUsers: (scheduleId) => `${SCHEDULE_BOOKINGS_BASE(scheduleId)}/booking-users`,
    bookingCalendar: (scheduleId) => `${SCHEDULE_BOOKINGS_BASE(scheduleId)}/booking-calendar`,
    capacity: (scheduleId) => `${SCHEDULE_BOOKINGS_BASE(scheduleId)}/capacity`,
    export: '/admin/schedule-master/export',
  },
  bookings: {
    list: '/admin/bookings',
    exportBookings: '/admin/bookings/export-bookings',
    paymentHistories: '/admin/bookings/payment-histories',
    exportPaymentHistories: '/admin/bookings/export-payment-histories',
  },
  bulkBooking: {
    preBook: '/admin/bulk-booking/pre-book',
    assignFreeRidesManual: '/admin/bulk-booking/assign-free-rides-manual',
    assignFreeRidesBulk: '/admin/bulk-booking/assign-free-rides',
    freeRideHistory: '/admin/free-ride/history',
    giveCreditRideManual: '/ride/give-credit-ride',
    giveCreditRidesBulk: '/ride/give-credit-rides/bulk',
  },
  trips: {
    list: '/admin/tripsRouter',
    complete: (tripId) => `/admin/tripsRouter/${tripId}/complete`,
  },
  holidays: {
    list: '/admin/holidays',
    detail: (holidayId) => `/admin/holidays/${holidayId}`,
  },
  banners: {
    list: '/admin/banners',
    status: (bannerId) => `/admin/banners/${bannerId}/status`,
    detail: (bannerId) => `/admin/banners/${bannerId}`,
  },
  notifications: {
    send: '/notification/send',
    broadcast: '/notification/broadcast',
    sendCsv: '/notification/send-csv',
  },
  adminUsers: {
    list: '/admin/admin-users',
    permissions: '/admin/admin-users/permissions',
    detail: (adminUserId) => `/admin/admin-users/${adminUserId}`,
  },
};
