import { env } from '@/config/app/env.config';
import { STORAGE_KEYS } from '@/config/app/storageKeys';

/**
 * Access token handling.
 *
 * The backend returns one access token in the response body (no refresh token, no httpOnly cookie),
 * so the browser has to hold it. To limit exposure:
 *  - it is cached in memory while the app runs,
 *  - it is persisted in sessionStorage by default, so it disappears when the tab/browser closes
 *    (set VITE_AUTH_STORAGE=local to stay signed in across browser restarts),
 *  - it is never written to the URL, Redux state or logs.
 */
let memoryToken = null;

const area = () => (env.authStorage === 'local' ? window.localStorage : window.sessionStorage);

function readStored() {
  try {
    return area().getItem(STORAGE_KEYS.accessToken);
  } catch {
    return null;
  }
}

function removeEverywhere() {
  for (const store of ['sessionStorage', 'localStorage']) {
    try {
      window[store].removeItem(STORAGE_KEYS.accessToken);
    } catch {
      /* ignore */
    }
  }
}

/** Decode a JWT payload without verifying it (only used to read `exp`). */
function decodePayload(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

export const tokenService = {
  get() {
    if (!memoryToken) memoryToken = readStored();
    return memoryToken;
  },

  set(token) {
    removeEverywhere(); // also drops a token left in the other storage area
    memoryToken = token;
    try {
      area().setItem(STORAGE_KEYS.accessToken, token);
    } catch {
      /* storage unavailable: the in-memory copy still works until reload */
    }
  },

  clear() {
    memoryToken = null;
    removeEverywhere();
  },

  /** Milliseconds until the JWT expires, or null when the token has no readable `exp`. */
  msUntilExpiry(token = tokenService.get()) {
    const exp = token ? decodePayload(token)?.exp : null;
    return typeof exp === 'number' ? exp * 1000 - Date.now() : null;
  },

  /** True when there is no token or it has expired. Tokens without `exp` count as not expired. */
  isExpired(token = tokenService.get()) {
    if (!token) return true;
    const ms = tokenService.msUntilExpiry(token);
    return ms !== null && ms <= 0;
  },
};
