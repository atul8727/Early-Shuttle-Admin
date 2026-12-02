import { useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loggedOut } from '@/features/auth/slices/authSlice';
import { selectCurrentUser, selectIsAuthenticated } from '@/features/auth/slices/authSelectors';

export function useAuth() {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const logout = useCallback(() => dispatch(loggedOut()), [dispatch]);
  return { user, isAuthenticated, logout };
}
