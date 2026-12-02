import { Navigate, Outlet, useLocation } from 'react-router';
import { useSelector } from 'react-redux';
import { LoadingState } from '@/components/feedback/LoadingState';
import { selectAuthStatus } from '@/features/auth/slices/authSelectors';

/** Pages for signed-out visitors (login, password reset). Signed-in admins are sent to the dashboard. */
export default function PublicRoute() {
  const location = useLocation();
  const status = useSelector(selectAuthStatus);

  if (status === 'checking') return <LoadingState fullScreen label="Checking your session" />;
  if (status === 'authenticated') {
    return <Navigate to={location.state?.from ?? '/dashboard'} replace />;
  }
  return <Outlet />;
}
