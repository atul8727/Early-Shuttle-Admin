/** Single place that reads Vite environment variables. */
const stripTrailingSlash = (value) => value.replace(/\/+$/, '');

// Used only by `npm run dev` when .env has no VITE_API_BASE_URL. Production builds never use it.
const DEV_FALLBACK_API_URL = 'https://uat.earlyshuttle.com/api/v1';

const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';

const resolvedUrl = stripTrailingSlash(
  configuredUrl || (import.meta.env.DEV ? DEV_FALLBACK_API_URL : ''),
);

// Dev only: send API calls through Vite's proxy (/__api) so the browser never makes a cross-origin
// request. This avoids CORS errors when the dev server runs on a port the backend has not allowed.
// Set VITE_USE_DEV_PROXY=false to call the API directly instead. Production builds never use the proxy.
function toDevProxyUrl(url) {
  if (!import.meta.env.DEV || import.meta.env.VITE_USE_DEV_PROXY === 'false') return url;
  try {
    const { pathname } = new URL(url);
    return `/__api${stripTrailingSlash(pathname)}`;
  } catch {
    return url; // already relative
  }
}

export const env = {
  apiBaseUrl: toDevProxyUrl(resolvedUrl),
  apiWithCredentials: (import.meta.env.VITE_API_WITH_CREDENTIALS ?? 'true') === 'true',
  apiTimeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 30000,
  authStorage: import.meta.env.VITE_AUTH_STORAGE === 'local' ? 'local' : 'session',
  isDev: import.meta.env.DEV,
};

if (!configuredUrl) {
  if (import.meta.env.DEV) {
    console.info(
      `[env] VITE_API_BASE_URL not set in .env, using ${DEV_FALLBACK_API_URL} for development.`,
    );
  } else {
    console.error('[env] VITE_API_BASE_URL is empty. Set it before building for production.');
  }
}