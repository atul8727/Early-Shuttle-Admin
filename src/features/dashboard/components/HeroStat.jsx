import { TONE_TILE } from '@/components/data-display/tones';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

/** Large headline number for a tab. `children` (usually a DistributionBar) sits underneath. */
export function HeroStat({
  label,
  value,
  hint,
  aside,
  icon: Icon,
  tone = 'primary',
  loading = false,
  children,
}) {
  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className={cn(
              'flex size-14 shrink-0 items-center justify-center rounded-card border',
              TONE_TILE[tone],
            )}
          >
            <Icon className="size-7" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted-foreground">{label}</p>
            {loading ? (
              <Skeleton className="mt-1.5 h-9 w-40" />
            ) : (
              <p className="font-display text-4xl font-bold tracking-tight">{value}</p>
            )}
            {hint && !loading ? (
              <p className="mt-1 text-xs font-medium text-muted-foreground">{hint}</p>
            ) : null}
          </div>
        </div>
        {aside && !loading ? <div className="shrink-0">{aside}</div> : null}
      </div>
      {children && <div className="mt-5">{children}</div>}
    </Card>
  );
}
