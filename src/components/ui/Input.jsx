import { cn } from '@/lib/utils';

export const inputBase =
  'h-10 w-full rounded-control border border-input bg-card px-3 text-sm text-foreground placeholder:text-muted-foreground transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:border-primary-text focus-visible:bg-card focus-visible:outline-2 focus-visible:outline-ring/30 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive aria-[invalid=true]:focus-visible:outline-destructive/30';

export function Input({
  className,
  containerClassName,
  icon: Icon,
  iconClassName,
  suffix,
  type = 'text',
  ref,
  ...props
}) {
  if (!Icon && !suffix) {
    return <input ref={ref} type={type} className={cn(inputBase, className)} {...props} />;
  }

  return (
    <div className={cn('relative flex items-center', containerClassName)}>
      {Icon ? (
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute left-1.5 flex size-7 items-center justify-center rounded-md border border-primary/25 bg-primary-soft text-primary-text',
            iconClassName,
          )}
        >
          <Icon className="size-4" />
        </span>
      ) : null}
      <input
        ref={ref}
        type={type}
        className={cn(inputBase, Icon && 'pl-10.5', suffix && 'pr-12', className)}
        {...props}
      />
      {suffix ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 text-xs font-semibold text-muted-foreground"
        >
          {suffix}
        </span>
      ) : null}
    </div>
  );
}
