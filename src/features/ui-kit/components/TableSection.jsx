import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { DataTable } from '@/components/data-display/DataTable';
import { FilterDropdown } from '@/components/data-display/FilterDropdown';
import { Pagination } from '@/components/data-display/Pagination';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/Button';
import { sampleRows, statusOptions } from '@/config/ui-kit/sampleData';

const PAGE_SIZE = 4;
const columns = [
  { key: 'id', header: 'Reference', sortable: true, className: 'font-medium' },
  { key: 'rider', header: 'Rider', sortable: true },
  { key: 'route', header: 'Route' },
  { key: 'status', header: 'Status', cell: (row) => <StatusBadge status={row.status} /> },
];

/** Search, filter, sort and pagination working on local sample rows. */
export function TableSection() {
  const [search, setSearch] = useState('');
  const [statuses, setStatuses] = useState([]);
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const rows = useMemo(() => {
    let result = sampleRows.filter(
      (row) =>
        (!statuses.length || statuses.includes(row.status)) &&
        `${row.id} ${row.rider} ${row.route}`.toLowerCase().includes(search.toLowerCase()),
    );
    if (sort) {
      result = [...result].sort(
        (a, b) => a[sort.key].localeCompare(b[sort.key]) * (sort.direction === 'asc' ? 1 : -1),
      );
    }
    return result;
  }, [search, statuses, sort]);

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = rows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (key) =>
    setSort((current) => {
      if (current?.key !== key) return { key, direction: 'asc' };
      return current.direction === 'asc' ? { key, direction: 'desc' } : null;
    });

  const showLoading = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1200);
  };

  return (
    <div className="-mx-5 -mb-5 border-t border-border">
      <TableToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
        searchPlaceholder="Search sample records"
        filters={
          <FilterDropdown
            label="Status"
            options={statusOptions}
            value={statuses}
            onChange={(value) => {
              setStatuses(value);
              setPage(1);
            }}
          />
        }
        actions={
          <>
            <Button variant="outline" onClick={showLoading}>
              Preview loading
            </Button>
            <Button variant="outline">
              <Download /> Export
            </Button>
          </>
        }
      />
      <DataTable
        columns={columns}
        data={pageRows}
        loading={loading}
        loadingRows={PAGE_SIZE}
        sort={sort}
        onSortChange={toggleSort}
        emptyState={
          <EmptyState
            title="No matching records"
            description="Try a different search or clear the filters."
          />
        }
      />
      <Pagination
        page={safePage}
        totalPages={totalPages}
        onPageChange={setPage}
        totalItems={rows.length}
        pageSize={PAGE_SIZE}
      />
    </div>
  );
}
