import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import RouteErrorPage from '@/features/errors/pages/RouteErrorPage';
import PermissionRoute from './PermissionRoute';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import {
  AdminUsersPage,
  BannerCreatePage,
  BannerManagementPage,
  BookingsManagementPage,
  CorporateManagementPage,
  CreditRidesPage,
  CustomPassCreatePage,
  CustomPassEditPage,
  DashboardPage,
  DriverCreatePage,
  DriverDetailPage,
  DriverEditPage,
  EmployeeCreatePage,
  EmployeeEditPage,
  ForgotPasswordPage,
  FreeRidesPage,
  HolidayManagementPage,
  LoginPage,
  NotFoundPage,
  NotificationManagementPage,
  OrganizationCreatePage,
  OrganizationEditPage,
  OrganizationEmployeesPage,
  PassCreatePage,
  PassEditPage,
  PassManagementPage,
  PreBookingPage,
  ROUTES,
  ResetPasswordPage,
  RouteCreatePage,
  RouteDetailPage,
  RouteEditPage,
  RouteImportPage,
  RouteManagementPage,
  StopImportPage,
  RouteSchedulesPage,
  ScheduleBookingsPage,
  ScheduleBookingUsersPage,
  ScheduleCreatePage,
  ScheduleDetailPage,
  ScheduleEditPage,
  ScheduleMasterPage,
  TripManagementPage,
  UiKitPage,
  UnauthorizedPage,
  UserCreatePage,
  UserDetailPage,
  UserEditPage,
  UserManagementPage,
  VehicleCreatePage,
  VehicleDetailPage,
  VehicleDriverManagementPage,
  VehicleEditPage,
} from './routeConfig';

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <Navigate to={ROUTES.dashboard} replace /> },

      // Signed-out pages
      {
        element: <PublicRoute />,
        children: [
          {
            element: <AuthLayout />,
            children: [
              { path: ROUTES.login, element: <LoginPage /> },
              { path: ROUTES.forgotPassword, element: <ForgotPasswordPage /> },
              { path: ROUTES.resetPassword, element: <ResetPasswordPage /> },
            ],
          },
        ],
      },

      // Signed-in pages. Add a module by adding its nav entry in config/navigation/navigation.config.js
      // and adding its route here.
      {
        element: <ProtectedRoute />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              { path: ROUTES.dashboard, element: <DashboardPage /> },
              { path: ROUTES.users, element: <UserManagementPage /> },
              { path: ROUTES.userCreate, element: <UserCreatePage /> },
              { path: ROUTES.userView, element: <UserDetailPage /> },
              { path: ROUTES.userEdit, element: <UserEditPage /> },
              { path: ROUTES.routes, element: <RouteManagementPage /> },
              { path: ROUTES.routeCreate, element: <RouteCreatePage /> },
              { path: ROUTES.routeImport, element: <RouteImportPage /> },
              { path: ROUTES.stopImport, element: <StopImportPage /> },
              { path: ROUTES.routeView, element: <RouteDetailPage /> },
              { path: ROUTES.routeEdit, element: <RouteEditPage /> },
              { path: ROUTES.vehicles, element: <VehicleDriverManagementPage /> },
              { path: ROUTES.vehicleCreate, element: <VehicleCreatePage /> },
              { path: ROUTES.vehicleView, element: <VehicleDetailPage /> },
              { path: ROUTES.vehicleEdit, element: <VehicleEditPage /> },
              { path: ROUTES.driverCreate, element: <DriverCreatePage /> },
              { path: ROUTES.driverView, element: <DriverDetailPage /> },
              { path: ROUTES.driverEdit, element: <DriverEditPage /> },
              { path: ROUTES.corporate, element: <CorporateManagementPage /> },
              { path: ROUTES.organizationCreate, element: <OrganizationCreatePage /> },
              { path: ROUTES.organizationView, element: <OrganizationEmployeesPage /> },
              { path: ROUTES.organizationEdit, element: <OrganizationEditPage /> },
              { path: ROUTES.employeeCreate, element: <EmployeeCreatePage /> },
              { path: ROUTES.employeeEdit, element: <EmployeeEditPage /> },
              { path: ROUTES.schedules, element: <ScheduleMasterPage /> },
              { path: ROUTES.routeSchedules, element: <RouteSchedulesPage /> },
              { path: ROUTES.scheduleCreate, element: <ScheduleCreatePage /> },
              { path: ROUTES.scheduleView, element: <ScheduleDetailPage /> },
              { path: ROUTES.scheduleBookings, element: <ScheduleBookingsPage /> },
              { path: ROUTES.scheduleBookingUsers, element: <ScheduleBookingUsersPage /> },
              {
                path: ROUTES.scheduleEdit,
                element: (
                  <PermissionRoute permission={PERMISSIONS.SCHEDULE_UPDATE}>
                    <ScheduleEditPage />
                  </PermissionRoute>
                ),
              },
              { path: ROUTES.bookings, element: <BookingsManagementPage /> },
              { path: ROUTES.passes, element: <PassManagementPage /> },
              { path: ROUTES.passCreate, element: <PassCreatePage /> },
              { path: ROUTES.passEdit, element: <PassEditPage /> },
              {
                path: ROUTES.customPasses,
                element: <Navigate to="/passes?tab=customPass" replace />,
              },
              { path: ROUTES.customPassCreate, element: <CustomPassCreatePage /> },
              { path: ROUTES.customPassEdit, element: <CustomPassEditPage /> },
              {
                path: ROUTES.preBooking,
                element: (
                  <PermissionRoute permission={PERMISSIONS.PRE_BOOKING_CREATE}>
                    <PreBookingPage />
                  </PermissionRoute>
                ),
              },
              {
                path: ROUTES.creditRides,
                element: (
                  <PermissionRoute permission={PERMISSIONS.CREDIT_RIDE_ASSIGN}>
                    <CreditRidesPage />
                  </PermissionRoute>
                ),
              },
              {
                path: ROUTES.freeRides,
                element: (
                  <PermissionRoute permission={PERMISSIONS.FREE_RIDE_ASSIGN}>
                    <FreeRidesPage />
                  </PermissionRoute>
                ),
              },
              { path: ROUTES.trips, element: <TripManagementPage /> },
              { path: ROUTES.holidays, element: <HolidayManagementPage /> },
              { path: ROUTES.banners, element: <BannerManagementPage /> },
              { path: ROUTES.bannerCreate, element: <BannerCreatePage /> },
              { path: ROUTES.notifications, element: <NotificationManagementPage /> },
              {
                path: ROUTES.adminUsers,
                element: (
                  <PermissionRoute requireSuperAdmin>
                    <AdminUsersPage />
                  </PermissionRoute>
                ),
              },
              { path: ROUTES.uiKit, element: <UiKitPage /> },
            ],
          },
        ],
      },

      { path: ROUTES.unauthorized, element: <UnauthorizedPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}