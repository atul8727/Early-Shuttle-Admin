import { useId, cloneElement, isValidElement } from 'react';
import { Label } from '@/components/ui/Label';
import { cn } from '@/lib/utils';

export function FormError({ id, children, className }) {
  if (!children) return null;
  return (
    <p
      id={id}
      role="alert"
      className={cn('text-[0.8125rem] font-medium text-destructive', className)}
    >
      {children}
    </p>
  );
}

export function FormLabel({ htmlFor, required, children, className }) {
  return (
    <Label htmlFor={htmlFor} className={className}>
      {children}
      {required && (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </Label>
  );
}

/**
 * Label + control + hint + error. The single child control receives `id`, `aria-invalid`
 * and `aria-describedby` automatically, so inputs stay accessible without extra wiring.
 */
export function FormField({ label, error, hint, required, action, className, children }) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })
    : children;

  return (
    <div className={cn('space-y-1.5', className)}>
      {(label || action) && (
        <div className="flex items-center justify-between gap-3">
          {label && (
            <FormLabel htmlFor={id} required={required}>
              {label}
            </FormLabel>
          )}
          {action}
        </div>
      )}
      {control}
      {hint && !error && (
        <p id={hintId} className="text-[0.8125rem] text-muted-foreground">
          {hint}
        </p>
      )}
      <FormError id={errorId}>{error}</FormError>
    </div>
  );
}
