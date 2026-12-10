import { env } from '@/config/app/env.config';
import { ApiError, buildApiError } from './apiError';
import { tokenService } from './tokenService';

let onUnauthorized = null;
let onForbidden = null;

/** The app registers one handler (clear session + redirect) so this file stays free of Redux/UI imports. */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

/** Registers a handler for HTTP 403 responses so permissions can be re-synced from /me. */
export function setForbiddenHandler(handler) {
  onForbidden = handler;
}

function buildUrl(path, query) {
  const url = `${env.apiBaseUrl}/${String(path).replace(/^\/+/, '')}`;
  if (!query) return url;
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') params.append(key, String(value));
  });
  const qs = params.toString();
  return qs ? `${url}?${qs}` : url;
}

async function parseBody(response, responseType) {
  if (response.status === 204) return null;
  if (responseType === 'blob') return response.blob();
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
  return null;
}

/**
 * Centralized fetch wrapper.
 *
 * options:
 *  - method, body (plain object, FormData or undefined), query (object)
 *  - auth (default true): attach `Authorization: Bearer <token>`
 *  - handle401 (default true): on 401 call the registered unauthorized handler.
 *    Login/forgot/reset calls pass `auth: false`, which also skips this, because a 401 there
 *    means "wrong credentials", not "session expired".
 *  - signal: AbortSignal for cancellation
 *
 * Resolves with the parsed JSON body, e.g. { message, data }. Throws ApiError otherwise.
 */
async function request(path, options = {}) {
  const {
    method = 'GET',
    body,
    query,
    auth = true,
    handle401 = auth,
    signal,
    headers = {},
    responseType,
  } = options;

  const requestHeaders = { Accept: 'application/json', ...headers };
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (body !== undefined && !isFormData) requestHeaders['Content-Type'] = 'application/json';

  if (auth) {
    const token = tokenService.get();
    if (token) requestHeaders.Authorization = `Bearer ${token}`;
  }

  const timeoutSignal = AbortSignal.timeout(env.apiTimeoutMs);
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  let response;
  try {
    response = await fetch(buildUrl(path, query), {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
      credentials: env.apiWithCredentials ? 'include' : 'same-origin',
      signal: combinedSignal,
    });
  } catch (error) {
    if (signal?.aborted) throw error; // caller cancelled on purpose
    if (error?.name === 'TimeoutError') {
      throw new ApiError('The request took too long. Check your connection and try again.');
    }
    throw new ApiError('Could not reach the server. Check your connection and try again.');
  }

  const payload = await parseBody(response, response.ok ? responseType : undefined);

  if (!response.ok) {
    const error = buildApiError(response.status, payload);
    if (error.isUnauthorized && handle401 && onUnauthorized) onUnauthorized(error);
    if (error.isForbidden && onForbidden) onForbidden(error, path);
    throw error;
  }

  // Some backends answer 200 with { success: false }. Treat that as a failure too.
  if (payload?.success === false) {
    throw buildApiError(response.status, payload);
  }

  return payload;
}

export const apiClient = {
  request,
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  put: (path, body, options) => request(path, { ...options, method: 'PUT', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
};
