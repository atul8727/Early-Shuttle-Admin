export const selectAuthStatus = (state) => state.auth.status;
export const selectIsAuthenticated = (state) => state.auth.status === 'authenticated';
export const selectCurrentUser = (state) => state.auth.user;
export const selectBootError = (state) => state.auth.bootError;
export const selectLoginPending = (state) => state.auth.loginPending;
export const selectLoginError = (state) => state.auth.loginError;
export const selectSessionExpired = (state) => state.auth.sessionExpired;
