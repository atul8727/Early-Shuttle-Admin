import { Button } from './Button';
import { Tooltip } from './Tooltip';
import { cn } from '@/lib/utils';

/** Icon-only button. `label` is required: it is the accessible name and the tooltip text. */
export function IconButton({
  label,
  tooltip = true,
  size = 'icon',
  variant = 'ghost',
  className,
  children,
  ...props
}) {
  const button = (
    <Button
      variant={variant}
      size={size}
      aria-label={label}
      className={cn('size-9', className)}
      {...props}
    >
      {children}
    </Button>
  );
  return tooltip ? <Tooltip content={label}>{button}</Tooltip> : button;
}
