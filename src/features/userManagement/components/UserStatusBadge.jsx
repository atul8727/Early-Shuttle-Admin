import { Badge } from '@/components/ui/Badge';

export function UserStatusBadge({ status }) {
  const active = status === 'ACTIVE';
  return <Badge variant={active ? 'success' : 'neutral'}>{active ? 'Active' : 'Inactive'}</Badge>;
}
