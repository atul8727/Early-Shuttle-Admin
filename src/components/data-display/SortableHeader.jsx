import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Column header button. `direction` is 'asc' | 'desc' | null. */
export function SortableHeader({ children, direction = null, onSort, className }) {
  const Icon = direction === 'asc' ? ArrowUp : direction === 'desc' ? ArrowDown : ArrowUpDown;
  return (
    <button
      type="button"
      onClick={onSort}
      className={cn(
        '-ml-2 inline-flex items-center gap-1.5 rounded-md border border-transparent px-2 py-1 font-semibold hover:border-border hover:bg-card hover:text-foreground',
        direction && 'text-foreground',
        className,
      )}
    >
      {children}
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="sr-only">
        {direction ? `sorted ${direction === 'asc' ? 'ascending' : 'descending'}` : 'sort'}
      </span>
    </button>
  );
}
