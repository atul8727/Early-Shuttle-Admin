import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

function fetchDashboardUsers(endpoint, { page = 1, limit = 10, search = '' } = {}, { signal } = {}) {
  return apiClient.get(endpoint, {
    query: {
      page,
      limit,
      search: typeof search === 'string' && search.trim() ? search.trim() : undefined,
    },
    signal,
  });
}

function exportDashboardUsers(endpoint, { search = '' } = {}, options = {}) {
  return apiClient.get(endpoint, {
    ...options,
    query: {
      search: typeof search === 'string' && search.trim() ? search.trim() : undefined,
    },
    responseType: 'blob',
  });
}

export const dashboardService = {
  /** GET /admin/dashboard/analytics */
  getAnalytics: ({ signal } = {}) => apiClient.get(API_ENDPOINTS.dashboard.analytics, { signal }),

  /** GET /admin/dashboard/users/active */
  getActiveUsers: (query, options) =>
    fetchDashboardUsers(API_ENDPOINTS.dashboard.activeUsers, query, options),

  /** GET /admin/dashboard/users/non-active */
  getNonActiveUsers: (query, options) =>
    fetchDashboardUsers(API_ENDPOINTS.dashboard.nonActiveUsers, query, options),

  /** GET /admin/dashboard/users/today-registered */
  getTodayRegisteredUsers: (query, options) =>
    fetchDashboardUsers(API_ENDPOINTS.dashboard.todayRegisteredUsers, query, options),

  /** GET /admin/dashboard/users/today-registered/export */
  exportTodayRegisteredUsers: (params, options) =>
    exportDashboardUsers(API_ENDPOINTS.dashboard.exportTodayRegisteredUsers, params, options),

  /** GET /admin/dashboard/users/non-active/export */
  exportNonActiveUsers: (params, options) =>
    exportDashboardUsers(API_ENDPOINTS.dashboard.exportNonActiveUsers, params, options),
};
