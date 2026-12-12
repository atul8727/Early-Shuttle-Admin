import { Download, MapPin, Pencil, Plus, RotateCcw, Upload } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  STOP_PAGE_SIZE,
  STOP_TYPE_FILTER_OPTIONS,
  getStopTypeBadgeVariant,
  getStopTypeLabel,
} from '@/config/routeManagement/routeManagement.config';
import { ImportCsvDialog } from '@/features/routeManagement/components/ImportCsvDialog';
import { StopFormDialog } from '@/features/routeManagement/components/StopFormDialog';
import { useStops } from '@/hooks/routeManagement/useStops';
import { getErrorMessage } from '@/services/api/apiError';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';
import { downloadBlob } from '@/utils/downloadBlob';

export function StopsTab({ createOpen = false, onCreateOpenChange }) {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [stopType, setStopType] = useState('ALL');
  const [exporting, setExporting] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: STOP_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      stop_type: stopType === 'ALL' ? undefined : stopType,
    }),
    [deferredSearch, page, stopType],
  );

  const { data, loading, error, refresh } = useStops(query);
  const stops = data?.stops ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || stopType !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStopType('ALL');
  };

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

  const exportStops = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await stopManagementService.export({
        search: search.trim() || undefined,
        stop_type: stopType === 'ALL' ? undefined : stopType,
      });
      downloadBlob(blob, 'stops.csv');
      toast.success('Stops CSV downloaded.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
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
      key: 'stopType',
      header: 'Type',
      className: 'whitespace-nowrap',
      cell: (stop) =>
        stop.stopType ? (
          <Badge variant={getStopTypeBadgeVariant(stop.stopType)}>
            {getStopTypeLabel(stop.stopType)}
          </Badge>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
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
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={stopType}
                onValueChange={(val) => {
                  setPage(1);
                  setStopType(val);
                }}
              >
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STOP_TYPE_FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {hasFilters ? (
                <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcw />
                  Reset
                </Button>
              ) : null}
            </div>
          }
          actions={
            <>
              <Button type="button" variant="outline" onClick={() => setImportOpen(true)}>
                <Upload />
                Import CSV
              </Button>
              <Button
                type="button"
                variant="primary"
                loading={exporting}
                disabled={exporting}
                onClick={exportStops}
              >
                <Download />
                Export CSV
              </Button>
            </>
          }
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
              description="Try a different search or filter, or create a new stop."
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

      <ImportCsvDialog
        open={importOpen}
        onOpenChange={setImportOpen}
        title="Import Stops"
        onUpload={(file) => stopManagementService.import(file)}
        onSuccess={() => refresh()}
      />
    </>
  );
}
