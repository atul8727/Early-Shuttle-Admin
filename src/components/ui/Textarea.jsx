import { cn } from '@/lib/utils';
import { inputBase } from './Input';

export function Textarea({ className, rows = 4, ref, ...props }) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(inputBase, 'h-auto min-h-20 py-2.5 leading-relaxed', className)}
      {...props}
    />
  );
}
