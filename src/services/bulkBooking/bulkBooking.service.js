import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

export const bulkBookingService = {
  preBook: (file, options) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API_ENDPOINTS.bulkBooking.preBook, formData, options);
  },

  assignFreeRidesManual: (payload, options) =>
    apiClient.post(API_ENDPOINTS.bulkBooking.assignFreeRidesManual, payload, options),

  assignFreeRidesBulk: (file, options) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API_ENDPOINTS.bulkBooking.assignFreeRidesBulk, formData, options);
  },

  getFreeRideHistory: (params = {}, options = {}) => {
    const query = {};
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        query[key] = typeof value === 'string' ? value.trim() : value;
      }
    });
    return apiClient.get(API_ENDPOINTS.bulkBooking.freeRideHistory, {
      query,
      ...options,
    });
  },

  giveCreditRideManual: (payload, options) =>
    apiClient.post(API_ENDPOINTS.bulkBooking.giveCreditRideManual, payload, options),

  giveCreditRidesBulk: (file, options) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API_ENDPOINTS.bulkBooking.giveCreditRidesBulk, formData, options);
  },
};
