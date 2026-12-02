/** Error thrown by apiClient for every failed request (HTTP error, network error, timeout). */
export class ApiError extends Error {
  constructor(message, { status = 0, errorCode = null, details = null, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
    this.details = details;
    this.data = data;
  }

  get isUnauthorized() {
    return this.status === 401;
  }
  get isForbidden() {
    return this.status === 403;
  }
  get isNetworkError() {
    return this.status === 0;
  }
}

/**
 * Backend error body used by the old panel: { message, errorCode, data: { errors } }.
 * Falls back to a readable generic message.
 */
export function buildApiError(status, body) {
  const message =
    (typeof body?.message === 'string' && body.message) ||
    (status === 401 && 'Your session is not valid. Please sign in again.') ||
    (status === 403 && 'You do not have permission to do this.') ||
    (status >= 500 && 'The server ran into a problem. Please try again.') ||
    'Something went wrong. Please try again.';
  return new ApiError(message, {
    status,
    errorCode: body?.errorCode ?? null,
    details: body?.data?.errors ?? null,
    data: body ?? null,
  });
}

/** Message that is safe to show in the UI for any thrown value. */
export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error instanceof ApiError) return error.message;
  if (typeof error === 'string') return error;
  return error?.message || fallback;
}
