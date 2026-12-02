import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const userManagementService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.users.list, { headers: JSON_HEADERS, query, ...options }),
  get: (userId, options) => apiClient.get(API_ENDPOINTS.users.detail(userId), { headers: JSON_HEADERS, ...options }),
  create: (data) => apiClient.post(API_ENDPOINTS.users.list, data),
  update: (userId, data) => apiClient.put(API_ENDPOINTS.users.detail(userId), data),
  export: (options) =>
    apiClient.get(API_ENDPOINTS.users.export, { headers: JSON_HEADERS, ...options, responseType: 'blob' }),
};
