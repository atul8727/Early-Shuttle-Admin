import { cn } from '@/lib/utils';

export const inputBase =
  'h-10 w-full rounded-control border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:border-primary-text focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-ring/30 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:outline-destructive/30';

export function Input({ className, type = 'text', ref, ...props }) {
  return <input ref={ref} type={type} className={cn(inputBase, className)} {...props} />;
}
