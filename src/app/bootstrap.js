import { toast } from 'sonner';
import { env } from '@/config/app/env.config';
import { STORAGE_KEYS } from '@/config/app/storageKeys';
import { store } from '@/store/index';
import { fetchProfile, loggedOut, sessionExpired } from '@/store/auth/authSlice';
import { setForbiddenHandler, setUnauthorizedHandler } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';
import { tokenService } from '@/services/api/tokenService';

const MAX_TIMEOUT_MS = 2 ** 31 - 1;
const FOCUS_REFRESH_INTERVAL_MS = 60_000;
let expiryTimer = null;
let lastProfileSyncAt = 0;
let forbiddenSyncInFlight = null;
let listenersBound = false;

function endSession() {
  if (store.getState().auth.status === 'unauthenticated') return;
  store.dispatch(sessionExpired());
  toast.warning('Your session has expired. Please sign in again.');
}

/** Re-syncs /admin/auth/me in the background without triggering a full-screen loading state. */
export function refreshPermissionsInBackground() {
  if (store.getState().auth.status !== 'authenticated') return null;
  lastProfileSyncAt = Date.now();
  return store.dispatch(fetchProfile({ background: true }));
}

function handleWindowFocus() {
  if (store.getState().auth.status !== 'authenticated') return;
  if (Date.now() - lastProfileSyncAt < FOCUS_REFRESH_INTERVAL_MS) return;
  refreshPermissionsInBackground();
}

function handleStorageSync(event) {
  if (env.authStorage !== 'local') return;
  if (event.storageArea !== window.localStorage) return;
  if (event.key !== null && event.key !== STORAGE_KEYS.accessToken) return;

  const { status } = store.getState().auth;
  const token = tokenService.get();

  if (!token || tokenService.isExpired(token)) {
    if (status !== 'unauthenticated') {
      store.dispatch(loggedOut());
    }
    return;
  }

  if (status === 'unauthenticated') {
    lastProfileSyncAt = Date.now();
    store.dispatch(fetchProfile());
  }
}

function handleForbidden(_error, path) {
  if (store.getState().auth.status !== 'authenticated') return;
  if (path === API_ENDPOINTS.auth.me) return;
  if (forbiddenSyncInFlight) return;

  forbiddenSyncInFlight = Promise.resolve(refreshPermissionsInBackground()).finally(() => {
    forbiddenSyncInFlight = null;
  });
}

/** While signed in, sign out automatically at the moment the token expires. */
function scheduleExpiry() {
  clearTimeout(expiryTimer);
  if (store.getState().auth.status !== 'authenticated') return;
  const ms = tokenService.msUntilExpiry();
  if (ms === null) return;
  expiryTimer = setTimeout(
    () => (tokenService.isExpired() ? endSession() : scheduleExpiry()),
    Math.min(Math.max(ms, 0), MAX_TIMEOUT_MS),
  );
}

/** Wires the API layer to the store. Runs once, before React renders. */
export function bootstrapApp() {
  // Any authenticated request that returns 401 ends the session. ProtectedRoute then redirects to /login.
  setUnauthorizedHandler(endSession);
  setForbiddenHandler(handleForbidden);

  if (!listenersBound && typeof window !== 'undefined') {
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('storage', handleStorageSync);
    listenersBound = true;
  }

  let lastStatus = null;
  store.subscribe(() => {
    const { status } = store.getState().auth;
    if (status === 'authenticated' && lastStatus !== 'authenticated') {
      lastProfileSyncAt = Date.now();
    }
    if (status === lastStatus) return;
    lastStatus = status;
    scheduleExpiry();
  });

  // A stored, unexpired token means we still need the profile to confirm the session.
  if (store.getState().auth.status === 'checking') {
    lastProfileSyncAt = Date.now();
    store.dispatch(fetchProfile());
  }
}

export function resetBootstrapTimersForTest() {
  lastProfileSyncAt = 0;
  forbiddenSyncInFlight = null;
}
