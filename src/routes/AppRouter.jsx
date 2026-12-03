import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import { placeholderModules } from '@/config/navigation/navigation.config';
import RouteErrorPage from '@/features/errors/pages/RouteErrorPage';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import {
  BannerCreatePage,
  BannerManagementPage,
  BookingsManagementPage,
  CorporateManagementPage,
  CustomPassCreatePage,
  CustomPassEditPage,
  DashboardPage,
  DriverCreatePage,
  DriverDetailPage,
  DriverEditPage,
  EmployeeCreatePage,
  EmployeeEditPage,
  ForgotPasswordPage,
  HolidayManagementPage,
  LoginPage,
  ModulePlaceholderPage,
  NotFoundPage,
  NotificationManagementPage,
  OrganizationCreatePage,
  OrganizationEditPage,
  OrganizationEmployeesPage,
  PassCreatePage,
  PassEditPage,
  PassManagementPage,
  ROUTES,
  ResetPasswordPage,
  RouteCreatePage,
  RouteDetailPage,
  RouteEditPage,
  RouteManagementPage,
  RouteSchedulesPage,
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

      // Signed-in pages. Add a real module by replacing its placeholder entry in config/navigation/navigation.config.js
      // and adding a route here.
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
              { path: ROUTES.scheduleEdit, element: <ScheduleEditPage /> },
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
              { path: ROUTES.trips, element: <TripManagementPage /> },
              { path: ROUTES.holidays, element: <HolidayManagementPage /> },
              { path: ROUTES.banners, element: <BannerManagementPage /> },
              { path: ROUTES.bannerCreate, element: <BannerCreatePage /> },
              { path: ROUTES.notifications, element: <NotificationManagementPage /> },
              { path: ROUTES.uiKit, element: <UiKitPage /> },
              ...placeholderModules.map((item) => ({
                path: item.path,
                element: <ModulePlaceholderPage />,
              })),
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