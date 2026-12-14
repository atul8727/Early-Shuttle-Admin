import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const scheduleMasterService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.schedules.list, {
      headers: JSON_HEADERS,
      query,
      ...options,
    }),

  get: (scheduleId, options) =>
    apiClient.get(API_ENDPOINTS.schedules.detail(scheduleId), {
      headers: JSON_HEADERS,
      ...options,
    }),

  bookingStats: (scheduleId, query, options) =>
    apiClient.get(API_ENDPOINTS.schedules.bookingStats(scheduleId), {
      headers: JSON_HEADERS,
      query,
      ...options,
    }),

  bookingUsers: (scheduleId, query, options) =>
    apiClient.get(API_ENDPOINTS.schedules.bookingUsers(scheduleId), {
      headers: JSON_HEADERS,
      query,
      ...options,
    }),

  bookingCalendar: (scheduleId, query, options) =>
    apiClient.get(API_ENDPOINTS.schedules.bookingCalendar(scheduleId), {
      headers: JSON_HEADERS,
      query,
      ...options,
    }),

  updateSeatCapacity: (scheduleId, payload, options) =>
    apiClient.patch(API_ENDPOINTS.schedules.capacity(scheduleId), payload, options),

  create: (payload, options) =>
    apiClient.post(API_ENDPOINTS.schedules.list, payload, options),

  update: (scheduleId, payload, options) =>
    apiClient.put(API_ENDPOINTS.schedules.detail(scheduleId), payload, options),

  export: (options) =>
    apiClient.get(API_ENDPOINTS.schedules.export, {
      responseType: 'blob',
      ...options,
    }),
};
