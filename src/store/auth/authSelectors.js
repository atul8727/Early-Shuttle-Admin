const EMPTY_PERMISSIONS = [];

export const selectAuthStatus = (state) => state.auth.status;
export const selectIsAuthenticated = (state) => state.auth.status === 'authenticated';
export const selectCurrentUser = (state) => state.auth.user;
export const selectIsSuperAdmin = (state) =>
  state.auth.status === 'authenticated' && Boolean(state.auth.isSuperAdmin);
export const selectPermissions = (state) =>
  state.auth.status === 'authenticated' && Array.isArray(state.auth.permissions)
    ? state.auth.permissions
    : EMPTY_PERMISSIONS;
export const selectHasPermission = (key) => (state) => {
  if (state.auth.status !== 'authenticated') return false;
  if (state.auth.isSuperAdmin) return true;
  if (!key) return true;
  return Array.isArray(state.auth.permissions) && state.auth.permissions.includes(key);
};
export const selectBootError = (state) => state.auth.bootError;
export const selectLoginPending = (state) => state.auth.loginPending;
export const selectLoginError = (state) => state.auth.loginError;
export const selectSessionExpired = (state) => state.auth.sessionExpired;
