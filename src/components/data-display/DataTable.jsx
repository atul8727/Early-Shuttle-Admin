import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './Table';
import { SortableHeader } from './SortableHeader';
import { Skeleton } from '@/components/feedback/Skeleton';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { cn } from '@/lib/utils';

/**
 * Presentational table. It never fetches: the page passes data in and handles search/sort/page itself.
 *
 * columns: [{ key, header, cell?(row), sortable?, align?: 'left'|'right'|'center', className? }]
 * sort:    { key, direction: 'asc' | 'desc' } | null, with onSortChange(key)
 */
export function DataTable({
  columns,
  data,
  rowKey = 'id',
  loading = false,
  loadingRows = 5,
  error,
  onRetry,
  emptyState,
  sort = null,
  onSortChange,
  className,
}) {
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  const alignClass = (align) =>
    align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : '';

  return (
    <Table className={className}>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          {columns.map((column) => (
            <TableHead
              key={column.key}
              className={cn(alignClass(column.align), column.className)}
              aria-sort={
                sort?.key === column.key
                  ? sort.direction === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : undefined
              }
            >
              {column.sortable && onSortChange ? (
                <SortableHeader
                  direction={sort?.key === column.key ? sort.direction : null}
                  onSort={() => onSortChange(column.key)}
                >
                  {column.header}
                </SortableHeader>
              ) : (
                column.header
              )}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading &&
          Array.from({ length: loadingRows }, (_, row) => (
            <TableRow key={`skeleton-${row}`} className="hover:bg-transparent">
              {columns.map((column) => (
                <TableCell key={column.key}>
                  <Skeleton className="h-4 w-full max-w-40" />
                </TableCell>
              ))}
            </TableRow>
          ))}
        {!loading &&
          data.map((row, index) => (
            <TableRow key={row[rowKey] ?? index}>
              {columns.map((column) => (
                <TableCell
                  key={column.key}
                  className={cn(alignClass(column.align), column.className)}
                >
                  {column.cell ? column.cell(row) : row[column.key]}
                </TableCell>
              ))}
            </TableRow>
          ))}
        {!loading && data.length === 0 && (
          <TableRow className="hover:bg-transparent">
            <TableCell colSpan={columns.length}>
              {emptyState ?? (
                <EmptyState
                  title="No records yet"
                  description="Records will show up here once they exist."
                />
              )}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
