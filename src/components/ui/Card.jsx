import { cn } from '@/lib/utils';

/** Flat card. `interactive` adds the hover state (background + border) for clickable cards. */
export function Card({ className, interactive = false, ...props }) {
  return (
    <div
      className={cn(
        'rounded-card border border-border bg-card text-card-foreground',
        interactive && 'transition-colors hover:border-primary hover:bg-primary-soft/40',
        className,
      )}
      {...props}
    />
  );
}
export function CardHeader({ className, ...props }) {
  return <div className={cn('flex flex-col gap-1 p-5 pb-0', className)} {...props} />;
}
export function CardTitle({ className, as: Comp = 'h3', ...props }) {
  return <Comp className={cn('font-display text-base font-semibold', className)} {...props} />;
}
export function CardDescription({ className, ...props }) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
export function CardContent({ className, ...props }) {
  return <div className={cn('p-5', className)} {...props} />;
}
export function CardFooter({ className, ...props }) {
  return (
    <div
      className={cn('flex items-center gap-2 border-t border-border p-4', className)}
      {...props}
    />
  );
}
