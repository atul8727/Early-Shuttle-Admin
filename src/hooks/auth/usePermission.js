import { useSelector } from 'react-redux';
import { selectHasPermission } from '@/store/auth/authSelectors';

export function usePermission(permission) {
  return useSelector(selectHasPermission(permission));
}
