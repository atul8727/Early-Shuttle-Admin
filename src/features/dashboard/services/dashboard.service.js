import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

// The Postman collection calls analytics with ?page=1&limit=10, so the same values are sent here.
const DEFAULT_QUERY = { page: 1, limit: 10 };

export const dashboardService = {
  /** GET /admin/dashboard/analytics */
  getAnalytics: ({ signal } = {}) =>
    apiClient.get(API_ENDPOINTS.dashboard.analytics, { query: DEFAULT_QUERY, signal }),
};