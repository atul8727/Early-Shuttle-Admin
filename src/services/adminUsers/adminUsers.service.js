import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

export const adminUsersService = {
  list: (options) => apiClient.get(API_ENDPOINTS.adminUsers.list, options),

  permissions: (options) => apiClient.get(API_ENDPOINTS.adminUsers.permissions, options),

  create: (payload, options) => apiClient.post(API_ENDPOINTS.adminUsers.list, payload, options),

  update: (adminUserId, payload, options) =>
    apiClient.patch(API_ENDPOINTS.adminUsers.detail(adminUserId), payload, options),

  remove: (adminUserId, options) =>
    apiClient.delete(API_ENDPOINTS.adminUsers.detail(adminUserId), options),
};
