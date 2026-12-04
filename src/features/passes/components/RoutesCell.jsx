import { Badge } from '@/components/ui/Badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';

export function RoutesCell({ routes = [] }) {
  if (!Array.isArray(routes) || routes.length === 0) {
    return <span className="text-muted-foreground">N/A</span>;
  }

  const first = routes[0];
  const remaining = routes.slice(1);

  return (
    <div className="min-w-0 space-y-1">
      <p className="line-clamp-2 break-words font-medium text-foreground" title={first.name || 'N/A'}>
        {first.name || 'N/A'}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <span>Route Code: {first.routeCode ?? 'N/A'}</span>
        {remaining.length > 0 ? (
          <Popover>
            <PopoverTrigger asChild>
              <button
                type="button"
                className="inline-flex cursor-pointer items-center rounded-full border border-border bg-muted px-2 py-0.5 text-[11px] font-semibold text-foreground transition-colors hover:border-primary hover:bg-primary-soft"
              >
                +{remaining.length} more
              </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="max-h-72 w-80 overflow-y-auto p-3">
              <p className="mb-2 font-display text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                All Included Routes ({routes.length})
              </p>
              <div className="divide-y divide-border">
                {routes.map((route, idx) => (
                  <div key={route.id || idx} className="py-2 first:pt-0 last:pb-0">
                    <p className="text-xs font-medium text-foreground">{route.name || 'N/A'}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant="neutral">Code: {route.routeCode ?? 'N/A'}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        ) : null}
      </div>
    </div>
  );
}
