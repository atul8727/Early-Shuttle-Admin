import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const routeManagementService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.routes.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
  metadata: (options) =>
    apiClient.get(API_ENDPOINTS.routes.metadata, {
      headers: JSON_HEADERS,
      ...options,
    }),
  get: (routeId, options) =>
    apiClient.get(API_ENDPOINTS.routes.detail(routeId), {
      headers: JSON_HEADERS,
      ...options,
    }),
  create: (data) => apiClient.post(API_ENDPOINTS.routes.create, data),
  update: (routeId, data) => apiClient.put(API_ENDPOINTS.routes.detail(routeId), data),
  export: (options) =>
    apiClient.get(API_ENDPOINTS.routes.export, {
      headers: JSON_HEADERS,
      ...options,
      responseType: 'blob',
    }),
};
