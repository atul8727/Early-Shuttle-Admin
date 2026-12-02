import { TONE_FILL } from '@/components/data-display/tones';
import { Skeleton } from '@/components/feedback/Skeleton';
import { formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';

/**
 * Stacked bar that shows how a total splits into parts, with a legend underneath.
 * segments: [{ label, value, tone }]. The bar is the sum of the segment values.
 */
export function DistributionBar({ segments, format = formatNumber, loading = false }) {
  if (loading) return <Skeleton className="h-10 w-full" />;

  const visible = segments.filter((segment) => segment.value > 0);
  const total = visible.reduce((sum, segment) => sum + segment.value, 0);
  const summary = segments.map((s) => `${s.label} ${format(s.value)}`).join(', ');

  return (
    <div className="space-y-3">
      <div
        role="img"
        aria-label={summary}
        className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full border border-border bg-muted"
      >
        {visible.map((segment) => (
          <div
            key={segment.label}
            className={cn('h-full', TONE_FILL[segment.tone])}
            style={{ width: `${(segment.value / total) * 100}%` }}
          />
        ))}
      </div>
      <ul className="flex flex-wrap gap-x-6 gap-y-1.5 text-sm">
        {segments.map((segment) => (
          <li key={segment.label} className="flex items-center gap-2">
            <span className={cn('size-2.5 rounded-full', TONE_FILL[segment.tone])} aria-hidden="true" />
            <span className="text-muted-foreground">{segment.label}</span>
            <span className="font-semibold">{format(segment.value)}</span>
            <span className="text-xs text-muted-foreground">({formatPercent(segment.value, total)})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}