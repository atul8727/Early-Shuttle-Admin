import { CheckCircle2, MapPinned, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { CopyableText } from '@/components/ui/CopyableText';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { TRIPS_PAGE_SIZE, TRIP_STATUS_OPTIONS } from '@/config/trips/trips.config';
import { useTrips } from '@/hooks/trips/useTrips';
import { getErrorMessage } from '@/services/api/apiError';
import { tripsService } from '@/services/trips/trips.service';

function getTripStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'COMPLETED') return 'success';
  if (upper === 'IN_PROGRESS') return 'warning';
  return 'neutral';
}

export default function TripManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [completeTarget, setCompleteTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: TRIPS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      status: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useTrips(query);
  const trips = data?.trips ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || status !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
  };

  const handleConfirmComplete = async () => {
    if (!completeTarget) return;
    setBusyId(completeTarget.tripId);
    try {
      await tripsService.complete(completeTarget.tripId);
      toast.success('Trip marked as completed.');
      setCompleteTarget(null);
      refresh();
    } catch (completeError) {
      toast.error(getErrorMessage(completeError));
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      key: 'tripId',
      header: 'Trip ID',
      className: 'whitespace-nowrap',
      cell: (trip) => <CopyableText value={trip.tripId} maxLength={8} label="Trip ID" />,
    },
    {
      key: 'driverName',
      header: 'Driver',
      className: 'min-w-36 font-semibold text-foreground',
      cell: (trip) => trip.driverName || 'N/A',
    },
    {
      key: 'routeName',
      header: 'Route',
      className: 'min-w-60 font-medium text-foreground',
      cell: (trip) => trip.routeName || 'N/A',
    },
    {
      key: 'vehicleNumber',
      header: 'Vehicle',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (trip) => trip.vehicleNumber || 'N/A',
    },
    {
      key: 'tripDate',
      header: 'Trip Date',
      className: 'whitespace-nowrap text-foreground',
      cell: (trip) => trip.tripDateLabel || 'N/A',
    },
    {
      key: 'scheduleStartTime',
      header: 'Schedule Time',
      className: 'whitespace-nowrap text-foreground',
      cell: (trip) => trip.scheduleStartTimeLabel || 'N/A',
    },
    {
      key: 'plannedStartTime',
      header: 'Planned Start',
      className: 'whitespace-nowrap text-foreground',
      cell: (trip) => trip.plannedStartTimeLabel || 'N/A',
    },
    {
      key: 'plannedEndTime',
      header: 'Planned End',
      className: 'whitespace-nowrap text-foreground',
      cell: (trip) => trip.plannedEndTimeLabel || 'N/A',
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (trip) => <Badge variant={getTripStatusVariant(trip.status)}>{trip.status}</Badge>,
    },
    {
      key: 'action',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (trip) => {
        const isCompleted = String(trip.status || '').toUpperCase() === 'COMPLETED';
        return (
          <Button
            size="sm"
            variant={isCompleted ? 'outline' : 'primary'}
            disabled={isCompleted || busyId === trip.tripId}
            onClick={() => setCompleteTarget(trip)}
          >
            <CheckCircle2 />
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </Button>
        );
      },
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Trip Management"
        description="View and manage all shuttle trips, active vehicles, driver assignments, and completion status."
      />

      <Card className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-border px-6 py-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <MapPinned className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">Trips</h2>
            <p className="text-xs text-muted-foreground">
              Monitor live trip progress and mark trips as completed once finished.
            </p>
          </div>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search by driver or vehicle"
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={status}
                onValueChange={(val) => {
                  setPage(1);
                  setStatus(val);
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {TRIP_STATUS_OPTIONS.map((option) => (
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
        />

        <DataTable
          className="min-w-[1160px]"
          columns={columns}
          data={trips}
          rowKey="tripId"
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={MapPinned}
              title="No trips found."
              description="Try adjusting your search keyword or trip status filter."
            />
          }
        />

        {!error && (
          <Pagination
            page={pagination?.current_page ?? page}
            totalPages={pagination?.total_pages ?? 1}
            totalItems={pagination?.total_items}
            pageSize={TRIPS_PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </Card>

      <ConfirmAlertDialog
        open={Boolean(completeTarget)}
        onOpenChange={(open) => {
          if (!open) setCompleteTarget(null);
        }}
        tone="primary"
        icon={CheckCircle2}
        loading={Boolean(completeTarget && busyId === completeTarget.tripId)}
        details={[
          { label: 'Driver', value: completeTarget?.driverName || 'N/A' },
          { label: 'Vehicle', value: completeTarget?.vehicleNumber || 'N/A' },
          { label: 'Route', value: completeTarget?.routeName || 'N/A' },
          { label: 'Trip Date', value: completeTarget?.tripDateLabel || 'N/A' },
        ]}
        title="Mark Trip as"
        highlightText="COMPLETED"
        description="Are you sure you want to mark this trip as completed?"
        confirmLabel="Mark Complete"
        cancelLabel="Cancel"
        onConfirm={handleConfirmComplete}
      />
    </PageContainer>
  );
}
