import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const customPassesService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.customPasses.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  get: (customPassId, options) =>
    apiClient.get(API_ENDPOINTS.customPasses.detail(customPassId), {
      headers: JSON_HEADERS,
      ...options,
    }),

  create: (payload, options) => apiClient.post(API_ENDPOINTS.customPasses.list, payload, options),

  update: (customPassId, payload, options) =>
    apiClient.put(API_ENDPOINTS.customPasses.detail(customPassId), payload, options),
};
