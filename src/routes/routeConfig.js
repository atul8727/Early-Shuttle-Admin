import { lazy } from 'react';

/** Route paths in one place so links and redirects never use string literals. */
export const ROUTES = {
  root: '/',
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  dashboard: '/dashboard',
  users: '/users',
  userCreate: '/users/new',
  userView: '/users/:userId',
  userEdit: '/users/:userId/edit',
  routes: '/routes',
  routeCreate: '/routes/new',
  routeView: '/routes/:routeId',
  routeEdit: '/routes/:routeId/edit',
  vehicles: '/vehicles',
  vehicleCreate: '/vehicles/new',
  vehicleView: '/vehicles/:vehicleId',
  vehicleEdit: '/vehicles/:vehicleId/edit',
  driverCreate: '/drivers/new',
  driverView: '/drivers/:driverId',
  driverEdit: '/drivers/:driverId/edit',
  corporate: '/corporate',
  organizationCreate: '/corporate/new',
  organizationView: '/corporate/:organizationId',
  organizationEdit: '/corporate/:organizationId/edit',
  employeeCreate: '/corporate/:organizationId/employees/new',
  employeeEdit: '/corporate/:organizationId/employees/:employeeId/edit',
  schedules: '/schedules',
  routeSchedules: '/schedules/:routeId',
  scheduleCreate: '/schedules/:routeId/new',
  scheduleView: '/schedules/:routeId/:scheduleId',
  scheduleBookings: '/schedules/:routeId/:scheduleId/bookings',
  scheduleBookingUsers: '/schedules/:routeId/:scheduleId/bookings/:date',
  scheduleEdit: '/schedules/:routeId/:scheduleId/edit',
  bookings: '/bookings',
  passes: '/passes',
  passCreate: '/passes/new',
  passEdit: '/passes/:passId/edit',
  customPasses: '/custom-passes',
  customPassCreate: '/custom-passes/new',
  customPassEdit: '/custom-passes/:customPassId/edit',
  preBooking: '/pre-booking',
  creditRides: '/credit-rides',
  freeRides: '/free-rides',
  trips: '/trips',
  holidays: '/holidays',
  banners: '/banners',
  bannerCreate: '/banners/add-banner',
  notifications: '/notifications',
  adminUsers: '/admin-users',
  unauthorized: '/unauthorized',
  uiKit: '/ui-kit',
};

// Pages are code-split. AppLayout/DashboardLayout/AuthLayout provide the Suspense fallback.
export const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
export const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
export const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
export const UserManagementPage = lazy(
  () => import('@/features/userManagement/pages/UserManagementPage'),
);
export const UserCreatePage = lazy(() => import('@/features/userManagement/pages/UserCreatePage'));
export const UserDetailPage = lazy(() => import('@/features/userManagement/pages/UserDetailPage'));
export const UserEditPage = lazy(() => import('@/features/userManagement/pages/UserEditPage'));
export const RouteManagementPage = lazy(
  () => import('@/features/routeManagement/pages/RouteManagementPage'),
);
export const RouteCreatePage = lazy(
  () => import('@/features/routeManagement/pages/RouteCreatePage'),
);
export const RouteDetailPage = lazy(
  () => import('@/features/routeManagement/pages/RouteDetailPage'),
);
export const RouteEditPage = lazy(
  () => import('@/features/routeManagement/pages/RouteEditPage'),
);
export const VehicleDriverManagementPage = lazy(
  () => import('@/features/vehicleDriver/pages/VehicleDriverManagementPage'),
);
export const VehicleCreatePage = lazy(
  () => import('@/features/vehicleDriver/pages/VehicleCreatePage'),
);
export const VehicleDetailPage = lazy(
  () => import('@/features/vehicleDriver/pages/VehicleDetailPage'),
);
export const VehicleEditPage = lazy(
  () => import('@/features/vehicleDriver/pages/VehicleEditPage'),
);
export const DriverCreatePage = lazy(
  () => import('@/features/vehicleDriver/pages/DriverCreatePage'),
);
export const DriverDetailPage = lazy(
  () => import('@/features/vehicleDriver/pages/DriverDetailPage'),
);
export const DriverEditPage = lazy(
  () => import('@/features/vehicleDriver/pages/DriverEditPage'),
);
export const CorporateManagementPage = lazy(
  () => import('@/features/corporate/pages/CorporateManagementPage'),
);
export const OrganizationCreatePage = lazy(
  () => import('@/features/corporate/pages/OrganizationCreatePage'),
);
export const OrganizationEmployeesPage = lazy(
  () => import('@/features/corporate/pages/OrganizationEmployeesPage'),
);
export const OrganizationEditPage = lazy(
  () => import('@/features/corporate/pages/OrganizationEditPage'),
);
export const EmployeeCreatePage = lazy(
  () => import('@/features/corporate/pages/EmployeeCreatePage'),
);
export const EmployeeEditPage = lazy(
  () => import('@/features/corporate/pages/EmployeeEditPage'),
);
export const ScheduleMasterPage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleMasterPage'),
);
export const RouteSchedulesPage = lazy(
  () => import('@/features/scheduleMaster/pages/RouteSchedulesPage'),
);
export const ScheduleCreatePage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleCreatePage'),
);
export const ScheduleDetailPage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleDetailPage'),
);
export const ScheduleBookingsPage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleBookingsPage'),
);
export const ScheduleBookingUsersPage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleBookingUsersPage'),
);
export const ScheduleEditPage = lazy(
  () => import('@/features/scheduleMaster/pages/ScheduleEditPage'),
);
export const BookingsManagementPage = lazy(
  () => import('@/features/bookings/pages/BookingsManagementPage'),
);
export const PassManagementPage = lazy(
  () => import('@/features/passes/pages/PassManagementPage'),
);
export const PassCreatePage = lazy(
  () => import('@/features/passes/pages/PassCreatePage'),
);
export const PassEditPage = lazy(
  () => import('@/features/passes/pages/PassEditPage'),
);
export const CustomPassCreatePage = lazy(
  () => import('@/features/customPasses/pages/CustomPassCreatePage'),
);
export const CustomPassEditPage = lazy(
  () => import('@/features/customPasses/pages/CustomPassEditPage'),
);
export const PreBookingPage = lazy(() => import('@/features/bulkBooking/pages/PreBookingPage'));
export const CreditRidesPage = lazy(() => import('@/features/bulkBooking/pages/CreditRidesPage'));
export const FreeRidesPage = lazy(() => import('@/features/bulkBooking/pages/FreeRidesPage'));
export const TripManagementPage = lazy(
  () => import('@/features/trips/pages/TripManagementPage'),
);
export const HolidayManagementPage = lazy(
  () => import('@/features/holidays/pages/HolidayManagementPage'),
);
export const BannerManagementPage = lazy(
  () => import('@/features/banners/pages/BannerManagementPage'),
);
export const BannerCreatePage = lazy(
  () => import('@/features/banners/pages/BannerCreatePage'),
);
export const NotificationManagementPage = lazy(
  () => import('@/features/notifications/pages/NotificationManagementPage'),
);
export const AdminUsersPage = lazy(() => import('@/features/adminUsers/pages/AdminUsersPage'));
export const UiKitPage = lazy(() => import('@/features/ui-kit/pages/UiKitPage'));
export const NotFoundPage = lazy(() => import('@/features/errors/pages/NotFoundPage'));
export const UnauthorizedPage = lazy(() => import('@/features/errors/pages/UnauthorizedPage'));
