import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const bookingsService = {
  listBookings: (query, options) =>
    apiClient.get(API_ENDPOINTS.bookings.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  exportBookings: (query, options) =>
    apiClient.get(API_ENDPOINTS.bookings.exportBookings, {
      query,
      responseType: 'blob',
      ...options,
    }),

  listPaymentHistories: (query, options) =>
    apiClient.get(API_ENDPOINTS.bookings.paymentHistories, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  exportPaymentHistories: (query, options) =>
    apiClient.get(API_ENDPOINTS.bookings.exportPaymentHistories, {
      query,
      responseType: 'blob',
      ...options,
    }),
};
