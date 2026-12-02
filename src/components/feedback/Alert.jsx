import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cva } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const alertVariants = cva('flex gap-3 rounded-control border p-3.5 text-sm', {
  variants: {
    variant: {
      info: 'border-info/30 bg-info/10',
      success: 'border-success/30 bg-success/10',
      warning: 'border-warning/30 bg-warning/10',
      destructive: 'border-destructive/30 bg-destructive/10',
    },
  },
  defaultVariants: { variant: 'info' },
});

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  destructive: CircleAlert,
};
const ICON_COLORS = {
  info: 'text-info',
  success: 'text-success',
  warning: 'text-warning',
  destructive: 'text-destructive',
};

export function Alert({ variant = 'info', title, children, className }) {
  const Icon = ICONS[variant];
  return (
    <div
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={cn(alertVariants({ variant }), className)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', ICON_COLORS[variant])} aria-hidden="true" />
      <div className="min-w-0 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && (
          <div className="text-muted-foreground [&_a]:font-semibold [&_a]:text-primary-text">
            {children}
          </div>
        )}
      </div>
    </div>
  );
}
