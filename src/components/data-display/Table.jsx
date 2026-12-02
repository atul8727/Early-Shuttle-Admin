import { cn } from '@/lib/utils';

/** Plain styled table primitives. The wrapper scrolls sideways on small screens. */
export function Table({ className, containerClassName, ...props }) {
  return (
    <div className={cn('scrollbar-thin w-full overflow-x-auto', containerClassName)}>
      <table className={cn('w-full caption-bottom text-sm', className)} {...props} />
    </div>
  );
}
export const TableHeader = ({ className, ...props }) => (
  <thead className={cn('bg-muted/60 [&_tr]:border-b', className)} {...props} />
);
export const TableBody = ({ className, ...props }) => (
  <tbody className={cn('[&_tr:last-child]:border-0', className)} {...props} />
);
export const TableRow = ({ className, ...props }) => (
  <tr
    className={cn('border-b border-border transition-colors hover:bg-primary-soft/50', className)}
    {...props}
  />
);
export const TableHead = ({ className, ...props }) => (
  <th
    scope="col"
    className={cn(
      'h-11 whitespace-nowrap px-4 text-left align-middle text-xs font-semibold text-muted-foreground',
      className,
    )}
    {...props}
  />
);
export const TableCell = ({ className, ...props }) => (
  <td className={cn('px-4 py-3 align-middle', className)} {...props} />
);
