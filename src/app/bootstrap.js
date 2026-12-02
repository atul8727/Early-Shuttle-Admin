import { toast } from 'sonner';
import { store } from '@/app/store';
import { fetchProfile, sessionExpired } from '@/features/auth/slices/authSlice';
import { setUnauthorizedHandler } from '@/services/api/apiClient';
import { tokenService } from '@/services/api/tokenService';

const MAX_TIMEOUT_MS = 2 ** 31 - 1;
let expiryTimer = null;

function endSession() {
  if (store.getState().auth.status === 'unauthenticated') return;
  store.dispatch(sessionExpired());
  toast.warning('Your session has expired. Please sign in again.');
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

  let lastStatus = null;
  store.subscribe(() => {
    const { status } = store.getState().auth;
    if (status === lastStatus) return;
    lastStatus = status;
    scheduleExpiry();
  });

  // A stored, unexpired token means we still need the profile to confirm the session.
  if (store.getState().auth.status === 'checking') {
    store.dispatch(fetchProfile());
  }
}
