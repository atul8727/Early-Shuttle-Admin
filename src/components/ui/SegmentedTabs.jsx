import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

/** Pill-style tabs. Radix provides arrow-key navigation and the ARIA wiring. */
export const SegmentedTabs = TabsPrimitive.Root;
export const SegmentedTabsContent = TabsPrimitive.Content;

export function SegmentedTabsList({ className, ...props }) {
  return (
    <TabsPrimitive.List
      className={cn('grid gap-1 rounded-card border border-border bg-card p-1', className)}
      {...props}
    />
  );
}

export function SegmentedTabsTrigger({ className, ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-control border border-transparent px-3 text-sm font-semibold text-muted-foreground transition-colors',
        'hover:border-primary/50 hover:bg-primary-soft hover:text-foreground',
        'data-[state=active]:border-primary-edge data-[state=active]:bg-primary data-[state=active]:text-primary-foreground',
        '[&_svg]:size-[18px] [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}