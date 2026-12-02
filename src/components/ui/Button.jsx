import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/feedback/Spinner';

export const buttonVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control border text-sm font-semibold transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'border-primary-edge bg-primary text-primary-foreground hover:border-primary-text hover:bg-primary-hover',
        secondary:
          'border-border bg-secondary text-secondary-foreground hover:border-primary hover:bg-primary-soft',
        outline: 'border-input bg-card text-foreground hover:border-primary hover:bg-primary-soft',
        ghost: 'border-transparent text-foreground hover:border-border hover:bg-muted',
        accent:
          'border-accent-edge bg-accent text-accent-foreground hover:border-accent-foreground/40 hover:bg-accent-hover',
        destructive:
          'border-destructive bg-destructive text-destructive-foreground hover:border-destructive-foreground/40 hover:bg-destructive/85',
        link: 'h-auto border-transparent p-0 text-primary-text underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-[0.8125rem] [&_svg]:size-4',
        md: 'h-10 px-4 [&_svg]:size-4',
        lg: 'h-11 px-6 text-[0.9375rem] [&_svg]:size-5',
        icon: 'size-10 [&_svg]:size-5',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ref,
  ...props
}) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      ref={ref}
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...(asChild ? {} : { type: props.type ?? 'button' })}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner className="size-4" />}
          {children}
        </>
      )}
    </Comp>
  );
}
