import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const vehicleDriverService = {
  listVehicles: (query, options) =>
    apiClient.get(API_ENDPOINTS.vehicles.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
  getVehicle: (vehicleId, options) =>
    apiClient.get(API_ENDPOINTS.vehicles.detail(vehicleId), {
      headers: JSON_HEADERS,
      ...options,
    }),
  createVehicle: (data) => apiClient.post(API_ENDPOINTS.vehicles.list, data),
  updateVehicle: (vehicleId, data) => apiClient.put(API_ENDPOINTS.vehicles.detail(vehicleId), data),
  exportVehicles: (options) =>
    apiClient.get(API_ENDPOINTS.vehicles.export, {
      headers: JSON_HEADERS,
      ...options,
      responseType: 'blob',
    }),

  listDrivers: (query, options) =>
    apiClient.get(API_ENDPOINTS.drivers.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
  getDriver: (driverId, options) =>
    apiClient.get(API_ENDPOINTS.drivers.detail(driverId), {
      headers: JSON_HEADERS,
      ...options,
    }),
  createDriver: (data) => apiClient.post(API_ENDPOINTS.drivers.list, data),
  updateDriver: (driverId, data) => apiClient.put(API_ENDPOINTS.drivers.detail(driverId), data),
  exportDrivers: (options) =>
    apiClient.get(API_ENDPOINTS.drivers.export, {
      headers: JSON_HEADERS,
      ...options,
      responseType: 'blob',
    }),
};
