import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const bannersService = {
  list: (options) =>
    apiClient.get(API_ENDPOINTS.banners.list, {
      headers: JSON_HEADERS,
      ...options,
    }),

  create: (formData, options) => apiClient.post(API_ENDPOINTS.banners.list, formData, options),

  toggleStatus: (bannerId, isActive, options) =>
    apiClient.patch(
      API_ENDPOINTS.banners.status(bannerId),
      { is_active: Boolean(isActive) },
      options,
    ),

  remove: (bannerId, options) =>
    apiClient.delete(API_ENDPOINTS.banners.detail(bannerId), {
      headers: JSON_HEADERS,
      ...options,
    }),
};
