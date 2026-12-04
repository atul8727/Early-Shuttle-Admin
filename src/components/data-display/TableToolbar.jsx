import { SearchInput } from '@/components/forms/SearchInput';
import { cn } from '@/lib/utils';

/** Search on the left, filters next to it, primary actions on the right. Every part is optional. */
export function TableToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search',
  filters,
  actions,
  className,
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between',
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {onSearchChange && (
          <SearchInput
            value={search ?? ''}
            onChange={(event) => onSearchChange(event.target.value)}
            onClear={() => onSearchChange('')}
            placeholder={searchPlaceholder}
            className="w-full sm:max-w-xs"
          />
        )}
        {filters}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
