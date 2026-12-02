/**
 * Backend routes, relative to VITE_API_BASE_URL.
 * Only authentication routes are wired up so far. Module routes are added with each module.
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
  },
};