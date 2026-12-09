import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const passesService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.passes.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  get: (passId, options) =>
    apiClient.get(API_ENDPOINTS.passes.detail(passId), {
      headers: JSON_HEADERS,
      ...options,
    }),

  create: (payload, options) => apiClient.post(API_ENDPOINTS.passes.list, payload, options),

  update: (passId, payload, options) =>
    apiClient.put(API_ENDPOINTS.passes.detail(passId), payload, options),

  export: (options) =>
    apiClient.get(API_ENDPOINTS.passes.export, {
      responseType: 'blob',
      ...options,
    }),

  listPurchased: (query, options) =>
    apiClient.get(API_ENDPOINTS.passes.purchased, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  updatePurchased: (purchasedPassId, payload, options) =>
    apiClient.put(API_ENDPOINTS.passes.purchasedDetail(purchasedPassId), payload, options),

  exportPurchased: (options) =>
    apiClient.get(API_ENDPOINTS.passes.exportPurchased, {
      responseType: 'blob',
      ...options,
    }),

  listCustomPassTypes: (query, options) =>
    apiClient.get(API_ENDPOINTS.customPasses.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
};
