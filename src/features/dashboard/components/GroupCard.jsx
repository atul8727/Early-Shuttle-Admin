import { StatCard } from '@/components/data-display/StatCard';
import { TONE_TILE } from '@/components/data-display/tones';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

/** A group total with its breakdown tiles underneath (for example Corporate: active and non-active). */
export function GroupCard({ title, value, icon: Icon, tone = 'primary', items, loading = false }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3.5">
        <div
          className={cn(
            'flex size-12 shrink-0 items-center justify-center rounded-control border',
            TONE_TILE[tone],
          )}
        >
          <Icon className="size-6" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">{title}</p>
          {loading ? (
            <Skeleton className="mt-1 h-8 w-24" />
          ) : (
            <p className="font-display text-3xl font-bold tracking-tight">{value}</p>
          )}
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <StatCard key={item.label} {...item} loading={loading} className="p-4" />
        ))}
      </div>
    </Card>
  );
}