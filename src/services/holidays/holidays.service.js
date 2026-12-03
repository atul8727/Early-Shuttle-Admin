import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const holidaysService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.holidays.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 20, ...query },
      ...options,
    }),

  create: (payload, options) => apiClient.post(API_ENDPOINTS.holidays.list, payload, options),

  update: (holidayId, payload, options) =>
    apiClient.put(API_ENDPOINTS.holidays.detail(holidayId), payload, options),

  deactivate: (holidayId, options) =>
    apiClient.delete(API_ENDPOINTS.holidays.detail(holidayId), {
      headers: JSON_HEADERS,
      ...options,
    }),
};
