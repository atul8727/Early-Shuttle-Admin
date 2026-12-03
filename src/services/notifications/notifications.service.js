import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

export const notificationsService = {
  sendToUser: (payload, options) =>
    apiClient.post(API_ENDPOINTS.notifications.send, payload, options),

  broadcast: (payload, options) =>
    apiClient.post(API_ENDPOINTS.notifications.broadcast, payload, options),

  sendCsv: (formData, options) =>
    apiClient.post(API_ENDPOINTS.notifications.sendCsv, formData, options),
};
