import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const stopManagementService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.stops.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 20, ...query },
      ...options,
    }),

  create: (data, options) => apiClient.post(API_ENDPOINTS.stops.list, data, options),

  update: (stopId, data, options) =>
    apiClient.put(API_ENDPOINTS.stops.detail(stopId), data, options),
};
