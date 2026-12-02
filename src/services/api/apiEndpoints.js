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
  },
};