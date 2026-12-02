import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

/**
 * Request shapes below come from the existing admin panel:
 *  - login:          POST { email, password }              -> { data: { accessToken } }
 *  - forgotPassword: POST { identifier }                   (identifier is the admin email, OTP is sent)
 *  - savePassword:   POST { identifier, otp, password }
 *  - me:             GET with Bearer token                 -> { data: <admin profile> }
 */
export const authService = {
  login: ({ email, password }) =>
    apiClient.post(API_ENDPOINTS.auth.login, { email, password }, { auth: false }),

  getProfile: (options) => apiClient.get(API_ENDPOINTS.auth.me, options),

  sendResetOtp: ({ identifier }) =>
    apiClient.post(API_ENDPOINTS.auth.forgotPassword, { identifier }, { auth: false }),

  savePassword: ({ identifier, otp, password }) =>
    apiClient.post(API_ENDPOINTS.auth.savePassword, { identifier, otp, password }, { auth: false }),
};
