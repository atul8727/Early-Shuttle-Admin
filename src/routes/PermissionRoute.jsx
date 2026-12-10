import { useSelector } from 'react-redux';
import { Navigate, Outlet } from 'react-router';
import { LoadingState } from '@/components/feedback/LoadingState';
import {
  selectAuthStatus,
  selectHasPermission,
  selectIsSuperAdmin,
} from '@/store/auth/authSelectors';
import { ROUTES } from './routeConfig';

export default function PermissionRoute({ permission, requireSuperAdmin = false, children }) {
  const authStatus = useSelector(selectAuthStatus);
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const hasPermission = useSelector(selectHasPermission(permission));

  if (authStatus === 'checking') {
    return <LoadingState label="Checking permissions" />;
  }
  if (authStatus !== 'authenticated') {
    return null;
  }
  if (requireSuperAdmin && !isSuperAdmin) {
    return <Navigate to={ROUTES.unauthorized} replace />;
  }
  if (permission && !hasPermission) {
    return <Navigate to={ROUTES.unauthorized} replace />;
  }

  return children ?? <Outlet />;
}
