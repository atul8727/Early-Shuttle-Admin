import { lazy } from 'react';

const CHUNK_RELOAD_KEY = 'es_chunk_reload_at';

function isChunkLoadError(error) {
  const message = String(error?.message || '');
  return (
    message.includes('Failed to fetch dynamically imported module') ||
    message.includes('Importing a module script failed') ||
    message.includes('Outdated Optimize Dep') ||
    error?.name === 'ChunkLoadError'
  );
}

/** Reload once on stale Vite optimize-dep/chunk 504s before surfacing RouteErrorPage. */
function lazyWithRetry(importer) {
  return lazy(async () => {
    try {
      return await importer();
    } catch (error) {
      if (typeof window !== 'undefined' && isChunkLoadError(error)) {
        try {
          const lastReload = Number(window.sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
          const now = Date.now();
          if (now - lastReload > 15000) {
            window.sessionStorage.setItem(CHUNK_RELOAD_KEY, String(now));
            window.location.reload();
            return new Promise(() => {});
          }
        } catch {
          // Ignore storage access errors and fall through to RouteErrorPage.
        }
      }
      throw error;
    }
  });
}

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
  routeImport: '/routes/import',
  stopImport: '/routes/stops/import',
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
export const LoginPage = lazyWithRetry(() => import('@/features/auth/pages/LoginPage'));
export const ForgotPasswordPage = lazyWithRetry(
  () => import('@/features/auth/pages/ForgotPasswordPage'),
);
export const ResetPasswordPage = lazyWithRetry(
  () => import('@/features/auth/pages/ResetPasswordPage'),
);
export const DashboardPage = lazyWithRetry(() => import('@/features/dashboard/pages/DashboardPage'));
export const UserManagementPage = lazyWithRetry(
  () => import('@/features/userManagement/pages/UserManagementPage'),
);
export const UserCreatePage = lazyWithRetry(
  () => import('@/features/userManagement/pages/UserCreatePage'),
);
export const UserDetailPage = lazyWithRetry(
  () => import('@/features/userManagement/pages/UserDetailPage'),
);
export const UserEditPage = lazyWithRetry(
  () => import('@/features/userManagement/pages/UserEditPage'),
);
export const RouteManagementPage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/RouteManagementPage'),
);
export const RouteCreatePage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/RouteCreatePage'),
);
export const RouteImportPage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/RouteImportPage'),
);
export const StopImportPage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/StopImportPage'),
);
export const RouteDetailPage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/RouteDetailPage'),
);
export const RouteEditPage = lazyWithRetry(
  () => import('@/features/routeManagement/pages/RouteEditPage'),
);
export const VehicleDriverManagementPage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/VehicleDriverManagementPage'),
);
export const VehicleCreatePage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/VehicleCreatePage'),
);
export const VehicleDetailPage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/VehicleDetailPage'),
);
export const VehicleEditPage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/VehicleEditPage'),
);
export const DriverCreatePage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/DriverCreatePage'),
);
export const DriverDetailPage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/DriverDetailPage'),
);
export const DriverEditPage = lazyWithRetry(
  () => import('@/features/vehicleDriver/pages/DriverEditPage'),
);
export const CorporateManagementPage = lazyWithRetry(
  () => import('@/features/corporate/pages/CorporateManagementPage'),
);
export const OrganizationCreatePage = lazyWithRetry(
  () => import('@/features/corporate/pages/OrganizationCreatePage'),
);
export const OrganizationEmployeesPage = lazyWithRetry(
  () => import('@/features/corporate/pages/OrganizationEmployeesPage'),
);
export const OrganizationEditPage = lazyWithRetry(
  () => import('@/features/corporate/pages/OrganizationEditPage'),
);
export const EmployeeCreatePage = lazyWithRetry(
  () => import('@/features/corporate/pages/EmployeeCreatePage'),
);
export const EmployeeEditPage = lazyWithRetry(
  () => import('@/features/corporate/pages/EmployeeEditPage'),
);
export const ScheduleMasterPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleMasterPage'),
);
export const RouteSchedulesPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/RouteSchedulesPage'),
);
export const ScheduleCreatePage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleCreatePage'),
);
export const ScheduleDetailPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleDetailPage'),
);
export const ScheduleBookingsPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleBookingsPage'),
);
export const ScheduleBookingUsersPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleBookingUsersPage'),
);
export const ScheduleEditPage = lazyWithRetry(
  () => import('@/features/scheduleMaster/pages/ScheduleEditPage'),
);
export const BookingsManagementPage = lazyWithRetry(
  () => import('@/features/bookings/pages/BookingsManagementPage'),
);
export const PassManagementPage = lazyWithRetry(
  () => import('@/features/passes/pages/PassManagementPage'),
);
export const PassCreatePage = lazyWithRetry(() => import('@/features/passes/pages/PassCreatePage'));
export const PassEditPage = lazyWithRetry(() => import('@/features/passes/pages/PassEditPage'));
export const CustomPassCreatePage = lazyWithRetry(
  () => import('@/features/customPasses/pages/CustomPassCreatePage'),
);
export const CustomPassEditPage = lazyWithRetry(
  () => import('@/features/customPasses/pages/CustomPassEditPage'),
);
export const PreBookingPage = lazyWithRetry(
  () => import('@/features/bulkBooking/pages/PreBookingPage'),
);
export const CreditRidesPage = lazyWithRetry(
  () => import('@/features/bulkBooking/pages/CreditRidesPage'),
);
export const FreeRidesPage = lazyWithRetry(
  () => import('@/features/bulkBooking/pages/FreeRidesPage'),
);
export const TripManagementPage = lazyWithRetry(
  () => import('@/features/trips/pages/TripManagementPage'),
);
export const HolidayManagementPage = lazyWithRetry(
  () => import('@/features/holidays/pages/HolidayManagementPage'),
);
export const BannerManagementPage = lazyWithRetry(
  () => import('@/features/banners/pages/BannerManagementPage'),
);
export const BannerCreatePage = lazyWithRetry(
  () => import('@/features/banners/pages/BannerCreatePage'),
);
export const NotificationManagementPage = lazyWithRetry(
  () => import('@/features/notifications/pages/NotificationManagementPage'),
);
export const AdminUsersPage = lazyWithRetry(
  () => import('@/features/adminUsers/pages/AdminUsersPage'),
);
export const UiKitPage = lazyWithRetry(() => import('@/features/ui-kit/pages/UiKitPage'));
export const NotFoundPage = lazyWithRetry(() => import('@/features/errors/pages/NotFoundPage'));
export const UnauthorizedPage = lazyWithRetry(
  () => import('@/features/errors/pages/UnauthorizedPage'),
);
