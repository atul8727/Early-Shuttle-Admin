import { Card } from '@/components/ui/Card';
import { Skeleton } from '@/components/feedback/Skeleton';
import { cn } from '@/lib/utils';
import { TONE_TILE } from './tones';

export function StatCard({
  label,
  value,
  icon: Icon,
  hint,
  tone = 'primary',
  loading = false,
  className,
}) {
  return (
    <Card interactive className={cn('flex items-start justify-between gap-3 p-5', className)}>
      <div className="min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        {loading ? (
          <Skeleton className="mt-2 h-8 w-24" />
        ) : (
          <p className="mt-1 font-display text-3xl font-bold tracking-tight">{value}</p>
        )}
        {hint && !loading && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {Icon && (
        <div
          className={cn(
            'flex size-10 shrink-0 items-center justify-center rounded-control border',
            TONE_TILE[tone],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </div>
      )}
    </Card>
  );
}