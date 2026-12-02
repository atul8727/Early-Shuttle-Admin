import { cn } from '@/lib/utils';
import { inputBase } from './Input';

export function Textarea({
  className,
  containerClassName,
  icon: Icon,
  iconClassName,
  rows = 4,
  ref,
  ...props
}) {
  if (!Icon) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(inputBase, 'h-auto min-h-20 py-2.5 leading-relaxed', className)}
        {...props}
      />
    );
  }

  return (
    <div className={cn('relative', containerClassName)}>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute left-1.5 top-2 flex size-7 items-center justify-center rounded-md border border-primary/25 bg-primary-soft text-primary-text',
          iconClassName,
        )}
      >
        <Icon className="size-4" />
      </span>
      <textarea
        ref={ref}
        rows={rows}
        className={cn(inputBase, 'h-auto min-h-20 py-2.5 pl-10.5 leading-relaxed', className)}
        {...props}
      />
    </div>
  );
}
