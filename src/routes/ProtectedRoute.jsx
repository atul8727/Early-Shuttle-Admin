import { Navigate, Outlet, useLocation } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { fetchProfile } from '@/features/auth/slices/authSlice';
import { selectAuthStatus, selectBootError } from '@/features/auth/slices/authSelectors';

/** Only lets signed-in admins through. Everyone else goes to /login and comes back afterwards. */
export default function ProtectedRoute() {
  const dispatch = useDispatch();
  const location = useLocation();
  const status = useSelector(selectAuthStatus);
  const bootError = useSelector(selectBootError);

  if (status === 'checking') return <LoadingState fullScreen label="Checking your session" />;

  if (status === 'error') {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <ErrorState
          title="Could not check your session"
          message={bootError}
          onRetry={() => dispatch(fetchProfile())}
        />
      </div>
    );
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return <Outlet />;
}
