import { MapPin, Pencil, Plus } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { STOP_PAGE_SIZE } from '@/config/routeManagement/routeManagement.config';
import { StopFormDialog } from '@/features/routeManagement/components/StopFormDialog';
import { useStops } from '@/hooks/routeManagement/useStops';

export function StopsTab({ createOpen = false, onCreateOpenChange }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [editTarget, setEditTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: STOP_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
    }),
    [deferredSearch, page],
  );

  const { data, loading, error, refresh } = useStops(query);
  const stops = data?.stops ?? [];
  const pagination = data?.pagination;

  const isEditMode = Boolean(editTarget?.id);
  const dialogOpen = isEditMode || createOpen;

  const handleDialogOpenChange = (open) => {
    if (!open) {
      setEditTarget(null);
      onCreateOpenChange?.(false);
    } else if (!isEditMode) {
      onCreateOpenChange?.(true);
    }
  };

  const columns = [
    {
      key: 'id',
      header: 'Stop ID',
      className: 'whitespace-nowrap',
      cell: (stop) => <CopyableText value={stop.id} maxLength={7} label="Stop ID" />,
    },
    {
      key: 'name',
      header: 'Name',
      className: 'min-w-52 font-semibold text-foreground',
      cell: (stop) => stop.name || 'N/A',
    },
    {
      key: 'landmark',
      header: 'Landmark',
      className: 'min-w-36 text-foreground',
      cell: (stop) => stop.landmark || <span className="text-muted-foreground">—</span>,
    },
    {
      key: 'zone',
      header: 'Zone',
      className: 'min-w-28 text-foreground',
      cell: (stop) => stop.zone || <span className="text-muted-foreground">—</span>,
    },
    {
      key: 'latitude',
      header: 'Latitude',
      className: 'whitespace-nowrap font-mono text-xs text-foreground',
      cell: (stop) => (stop.latitude !== null ? stop.latitude : 'N/A'),
    },
    {
      key: 'longitude',
      header: 'Longitude',
      className: 'whitespace-nowrap font-mono text-xs text-foreground',
      cell: (stop) => (stop.longitude !== null ? stop.longitude : 'N/A'),
    },
    {
      key: 'routesCount',
      header: 'Routes Count',
      align: 'center',
      className: 'whitespace-nowrap',
      cell: (stop) => (
        <Badge variant={stop.routesCount > 0 ? 'primary' : 'neutral'}>
          {stop.routesCount} {stop.routesCount === 1 ? 'route' : 'routes'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (stop) => (
        <Button type="button" size="sm" onClick={() => setEditTarget(stop)}>
          <Pencil />
          Edit
        </Button>
      ),
    },
  ];

  return (
    <>
      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search stops by name"
        />

        <DataTable
          columns={columns}
          data={stops}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={MapPin}
              title="No stops found"
              description="Try a different search or create a new stop."
              action={
                <Button type="button" onClick={() => onCreateOpenChange?.(true)}>
                  <Plus />
                  Create New Stop
                </Button>
              }
            />
          }
        />

        {!error && (
          <Pagination
            page={pagination?.current_page ?? page}
            totalPages={pagination?.total_pages ?? 1}
            totalItems={pagination?.total_items}
            pageSize={STOP_PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </Card>

      <StopFormDialog
        key={`${isEditMode ? 'edit' : 'create'}-${editTarget?.id ?? 'new'}-${dialogOpen}`}
        open={dialogOpen}
        onOpenChange={handleDialogOpenChange}
        mode={isEditMode ? 'edit' : 'create'}
        stop={editTarget}
        onSuccess={() => refresh()}
      />
    </>
  );
}
