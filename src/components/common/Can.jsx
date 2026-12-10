import { useSelector } from 'react-redux';
import { usePermission } from '@/hooks/auth/usePermission';
import { selectIsAuthenticated, selectIsSuperAdmin } from '@/store/auth/authSelectors';

export function Can({ permission, requireSuperAdmin = false, fallback = null, children }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const hasPermission = usePermission(permission);

  if (!isAuthenticated) return fallback;
  if (requireSuperAdmin && !isSuperAdmin) return fallback;
  if (permission && !hasPermission) return fallback;

  return children;
}
