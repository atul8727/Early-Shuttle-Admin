import { createBrowserRouter, Navigate, RouterProvider } from 'react-router';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import { placeholderModules } from '@/config/navigation/navigation.config';
import RouteErrorPage from '@/features/errors/pages/RouteErrorPage';
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import {
  DashboardPage,
  ForgotPasswordPage,
  LoginPage,
  ModulePlaceholderPage,
  NotFoundPage,
  ROUTES,
  ResetPasswordPage,
  UiKitPage,
  UnauthorizedPage,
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
