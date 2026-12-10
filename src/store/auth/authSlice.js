import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { authService } from '@/services/auth/auth.service';
import { ApiError, getErrorMessage } from '@/services/api/apiError';
import { tokenService } from '@/services/api/tokenService';

/**
 * status:
 *  - checking:        a stored token exists and the profile request is in flight
 *  - authenticated:   profile loaded
 *  - unauthenticated: no (valid) session
 *  - error:           profile could not be loaded for a non-auth reason (network/server); token is kept
 */
export function getInitialAuthState() {
  const token = tokenService.get();
  const hasValidToken = Boolean(token) && !tokenService.isExpired(token);
  if (token && !hasValidToken) tokenService.clear();
  return {
    status: hasValidToken ? 'checking' : 'unauthenticated',
    user: null,
    isSuperAdmin: false,
    permissions: [],
    bootError: null,
    sessionExpired: false,
    loginPending: false,
    loginError: null,
  };
}

/** Loads the current admin from GET /admin/auth/me. */
export const fetchProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await authService.getProfile();
      return res?.data ?? null;
    } catch (error) {
      return rejectWithValue({ message: getErrorMessage(error), status: error?.status ?? 0 });
    }
  },
);

/** POST /admin/auth/login, store the access token, then load the profile. */
export const login = createAsyncThunk('auth/login', async (credentials, { rejectWithValue }) => {
  try {
    const res = await authService.login(credentials);
    const accessToken = res?.data?.accessToken;
    if (!accessToken) {
      throw new ApiError('Sign in succeeded but the server did not return an access token.');
    }
    tokenService.set(accessToken);
    const profile = await authService.getProfile();
    return profile?.data ?? null;
  } catch (error) {
    tokenService.clear();
    return rejectWithValue({ message: getErrorMessage(error) });
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialAuthState,
  reducers: {
    /** User chose to sign out. */
    loggedOut(state) {
      tokenService.clear();
      Object.assign(state, getInitialAuthState(), { status: 'unauthenticated' });
    },
    /** Backend answered 401 for an authenticated request. */
    sessionExpired(state) {
      tokenService.clear();
      state.status = 'unauthenticated';
      state.user = null;
      state.isSuperAdmin = false;
      state.permissions = [];
      state.sessionExpired = true;
    },
    clearLoginError(state) {
      state.loginError = null;
    },
    clearSessionExpired(state) {
      state.sessionExpired = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state, action) => {
        const isBackground = Boolean(action.meta.arg?.background);
        if (!isBackground && state.status !== 'authenticated') {
          state.status = 'checking';
          state.bootError = null;
        }
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = 'authenticated';
        state.user = action.payload;
        state.isSuperAdmin = Boolean(action.payload?.is_super_admin);
        state.permissions = Array.isArray(action.payload?.permissions)
          ? action.payload.permissions
          : [];
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (action.payload?.status === 401) {
          // sessionExpired() already ran through the unauthorized handler
          state.status = 'unauthenticated';
          state.user = null;
          state.isSuperAdmin = false;
          state.permissions = [];
          tokenService.clear();
          return;
        }
        const isBackground = Boolean(action.meta.arg?.background);
        if (isBackground && state.status === 'authenticated') {
          return;
        }
        state.status = 'error';
        state.bootError = action.payload?.message ?? 'Could not load your account.';
      })
      .addCase(login.pending, (state) => {
        state.loginPending = true;
        state.loginError = null;
        state.sessionExpired = false;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loginPending = false;
        state.status = 'authenticated';
        state.user = action.payload;
        state.isSuperAdmin = Boolean(action.payload?.is_super_admin);
        state.permissions = Array.isArray(action.payload?.permissions)
          ? action.payload.permissions
          : [];
      })
      .addCase(login.rejected, (state, action) => {
        state.loginPending = false;
        state.loginError = action.payload?.message ?? 'Could not sign in.';
      });
  },
});

export const { loggedOut, sessionExpired, clearLoginError, clearSessionExpired } =
  authSlice.actions;
export default authSlice.reducer;
