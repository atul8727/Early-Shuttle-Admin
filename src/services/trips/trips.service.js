import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const tripsService = {
  list: (query, options) =>
    apiClient.get(API_ENDPOINTS.trips.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),

  complete: (tripId, options) =>
    apiClient.patch(API_ENDPOINTS.trips.complete(tripId), undefined, {
      headers: JSON_HEADERS,
      ...options,
    }),
};
