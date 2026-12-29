import { env } from '@/config/app/env.config';
import { STORAGE_KEYS } from '@/config/app/storageKeys';

let memoryToken = null;

const area = () => (env.authStorage === 'local' ? window.localStorage : window.sessionStorage);

function readStored() {
  try {
    return { ok: true, value: area().getItem(STORAGE_KEYS.accessToken) };
  } catch {
    return { ok: false, value: null };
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
    const stored = readStored();
    if (stored.ok) {
      memoryToken = stored.value;
      return stored.value;
    }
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



