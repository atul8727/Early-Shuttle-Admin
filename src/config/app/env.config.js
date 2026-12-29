/** Single place that reads Vite environment variables. */
const stripTrailingSlash = (value) => value.replace(/\/+$/, '');

// Used only by `npm run dev` when .env has no VITE_API_BASE_URL. Production builds never use it.
const DEV_FALLBACK_API_URL = 'https://uat.earlyshuttle.com/api/v1';

const configuredUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? '';

const resolvedUrl = stripTrailingSlash(
  configuredUrl || (import.meta.env.DEV ? DEV_FALLBACK_API_URL : ''),
);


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
  authStorage: import.meta.env.VITE_AUTH_STORAGE === 'session' ? 'session' : 'local',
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