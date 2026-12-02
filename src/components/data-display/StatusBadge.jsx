import { Badge } from '@/components/ui/Badge';

/** One mapping from backend-style status strings to a badge color, so every table agrees. */
const STATUS_VARIANTS = {
  active: 'success',
  completed: 'success',
  paid: 'success',
  confirmed: 'success',
  pending: 'warning',
  scheduled: 'info',
  inactive: 'neutral',
  draft: 'neutral',
  expired: 'destructive',
  cancelled: 'destructive',
  failed: 'destructive',
  blocked: 'destructive',
};

export function StatusBadge({ status, label, variant }) {
  const key = String(status ?? '').toLowerCase();
  const text =
    label ??
    (status
      ? String(status)
          .replace(/[_-]/g, ' ')
          .toLowerCase()
          .replace(/^\w/, (c) => c.toUpperCase())
      : 'Unknown');
  return (
    <Badge variant={variant ?? STATUS_VARIANTS[key] ?? 'neutral'}>
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {text}
    </Badge>
  );
}
