import { lazy } from 'react';

/** Route paths in one place so links and redirects never use string literals. */
export const ROUTES = {
  root: '/',
  login: '/login',
  forgotPassword: '/forgot-password',
  resetPassword: '/reset-password',
  dashboard: '/dashboard',
  unauthorized: '/unauthorized',
  uiKit: '/ui-kit',
};

// Pages are code-split. AppLayout/DashboardLayout/AuthLayout provide the Suspense fallback.
export const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
export const ForgotPasswordPage = lazy(() => import('@/features/auth/pages/ForgotPasswordPage'));
export const ResetPasswordPage = lazy(() => import('@/features/auth/pages/ResetPasswordPage'));
export const DashboardPage = lazy(() => import('@/features/dashboard/pages/DashboardPage'));
export const ModulePlaceholderPage = lazy(
  () => import('@/features/modules/pages/ModulePlaceholderPage'),
);
export const UiKitPage = lazy(() => import('@/features/ui-kit/pages/UiKitPage'));
export const NotFoundPage = lazy(() => import('@/features/errors/pages/NotFoundPage'));
export const UnauthorizedPage = lazy(() => import('@/features/errors/pages/UnauthorizedPage'));
