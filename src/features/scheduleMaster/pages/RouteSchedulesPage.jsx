import {
  ArrowLeft,
  Bus,
  CalendarCheck,
  CalendarClock,
  Download,
  Eye,
  Pencil,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { toast } from 'sonner';
import { Can } from '@/components/common/Can';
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
import { Switch } from '@/components/ui/Switch';
import { TimeInput } from '@/components/ui/TimeInput';
import {
  OPERATING_DAY_OPTIONS,
  SCHEDULE_PAGE_SIZE,
  SCHEDULE_STATUS_OPTIONS,
} from '@/config/scheduleMaster/scheduleMaster.config';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { useRoute } from '@/hooks/routeManagement/useRoute';
import { useViewScheduleMaster } from '@/hooks/scheduleMaster/useViewScheduleMaster';
import { downloadBlob, formatCurrency } from '@/lib/format';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';
import { ensureSeconds } from '@/utils/scheduleMaster/scheduleMaster.schemas';

export default function RouteSchedulesPage() {
  const { routeId } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [operatingDay, setOperatingDay] = useState('ALL');
  const [startTime, setStartTime] = useState('');
  const [reachTime, setReachTime] = useState('');
  const [statusTarget, setStatusTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      route_id: routeId,
      page,
      limit: SCHEDULE_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
      start_time: startTime ? ensureSeconds(startTime) : undefined,
      reach_time: reachTime ? ensureSeconds(reachTime) : undefined,
      operating_days: operatingDay === 'ALL' ? undefined : operatingDay,
    }),
    [deferredSearch, operatingDay, page, reachTime, routeId, startTime, status],
  );

  const { data: routeData } = useRoute(routeId);
  const { data, loading, error, refresh } = useViewScheduleMaster(query);

  const schedules = data?.schedules ?? [];
  const pagination = data?.pagination;
  const routeTitle = data?.route?.name || routeData?.name || 'Route';
  const routeStopsCount =
    routeData?.stops?.length ??
    routeData?.totalStops ??
    schedules[0]?.routeStats?.totalStops ??
    0;

  const hasFilters =
    Boolean(search.trim()) ||
    status !== 'ALL' ||
    operatingDay !== 'ALL' ||
    Boolean(startTime) ||
    Boolean(reachTime);

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
    setOperatingDay('ALL');
    setStartTime('');
    setReachTime('');
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      await scheduleMasterService.update(statusTarget.id, { is_active: nextActive });
      toast.success(`Schedule is now ${nextActive ? 'active' : 'inactive'}.`);
      setStatusTarget(null);
      refresh();
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError));
    } finally {
      setBusyId(null);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await scheduleMasterService.export();
      downloadBlob(blob, 'schedule.csv');
      toast.success('Schedule CSV downloaded.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const nextStatusLabel = statusTarget?.isActive ? 'INACTIVE' : 'ACTIVE';
  const isActivating = nextStatusLabel === 'ACTIVE';

  const columns = [
    {
      key: 'busDetails',
      header: 'Bus Details',
      className: 'min-w-44',
      cell: (schedule) => (
        <div>
          <p className="font-semibold text-foreground">
            {schedule.vehicle?.vehicleNumber || 'N/A'}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {schedule.vehicle?.vehicleModel || 'N/A'}
            {schedule.vehicle?.seatingCapacity !== null
              ? ` · ${schedule.vehicle.seatingCapacity} seats`
              : ''}
          </p>
          <div className="mt-1">
            <CopyableText value={schedule.id} maxLength={7} label="Schedule ID" />
          </div>
        </div>
      ),
    },
    {
      key: 'driverDetails',
      header: 'Driver Details',
      className: 'min-w-40',
      cell: (schedule) => (
        <div>
          <p className="font-semibold text-foreground">{schedule.driver?.fullName || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {schedule.driver?.phoneNumber || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'fare',
      header: 'Fare',
      align: 'right',
      className: 'whitespace-nowrap font-semibold',
      cell: (schedule) =>
        schedule.fareAmount !== null ? formatCurrency(schedule.fareAmount) : 'N/A',
    },
    {
      key: 'startTime',
      header: 'Start time',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (schedule) => schedule.startTimeLabel || 'N/A',
    },
    {
      key: 'reachTime',
      header: 'Reach time',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (schedule) => schedule.reachTimeLabel || 'N/A',
    },
    {
      key: 'operatingDays',
      header: 'Operational Days',
      className: 'min-w-44',
      cell: (schedule) => {
        const days = schedule.operatingDays ?? [];
        if (days.length === 0) return 'N/A';
        if (days.length === 7) return <Badge variant="primary">All Days</Badge>;
        return (
          <div className="flex flex-wrap gap-1">
            {days.map((day) => (
              <Badge key={day} variant="neutral">
                {day}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: 'scheduleType',
      header: 'Schedule Type',
      className: 'whitespace-nowrap',
      cell: (schedule) => (
        <Badge variant={schedule.scheduleType === 'REVERSE' ? 'accent' : 'neutral'}>
          {schedule.scheduleType || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (schedule) => (
        <Switch
          checked={schedule.isActive}
          disabled={busyId === schedule.id}
          onCheckedChange={() => setStatusTarget(schedule)}
          aria-label={`Set schedule ${schedule.startTimeLabel} ${schedule.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-64',
      cell: (schedule) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="outline">
            <Link to={`/schedules/${routeId}/${schedule.id}/bookings`}>
              <CalendarCheck />
              Booking
            </Link>
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link to={`/schedules/${routeId}/${schedule.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Can permission={PERMISSIONS.SCHEDULE_UPDATE}>
            <Button asChild size="sm">
              <Link to={`/schedules/${routeId}/${schedule.id}/edit`}>
                <Pencil />
                Edit
              </Link>
            </Button>
          </Can>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={routeTitle}
        description={`${routeStopsCount} stops · Manage schedules, drivers, vehicles, and operating days.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={ROUTES.schedules}>
                <ArrowLeft />
                Back to routes
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/schedules/${routeId}/new`}>
                <Plus />
                Add Schedule
              </Link>
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-border px-6 py-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Bus className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Schedule Management
            </h2>
            <p className="text-xs text-muted-foreground">
              Manage, add, and update schedule records to streamline route planning and ensure
              efficient operations.
            </p>
          </div>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search driver, vehicle or schedule"
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={status}
                onValueChange={(val) => {
                  setPage(1);
                  setStatus(val);
                }}
              >
                <SelectTrigger className="w-36">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SCHEDULE_STATUS_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={operatingDay}
                onValueChange={(val) => {
                  setPage(1);
                  setOperatingDay(val);
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {OPERATING_DAY_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <TimeInput
                aria-label="Start time filter"
                title="Start time (HH:MM)"
                containerClassName="w-36"
                value={startTime}
                onChange={(val) => {
                  setPage(1);
                  setStartTime(val);
                }}
              />

              <TimeInput
                aria-label="Reach time filter"
                title="Reach time (HH:MM)"
                containerClassName="w-36"
                value={reachTime}
                onChange={(val) => {
                  setPage(1);
                  setReachTime(val);
                }}
              />

              {hasFilters ? (
                <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                  <RotateCcw />
                  Reset
                </Button>
              ) : null}
            </div>
          }
          actions={
            <Button variant="primary" onClick={handleExport} disabled={exporting}>
              <Download />
              {exporting ? 'Exporting...' : 'Export CSV'}
            </Button>
          }
        />

        <DataTable
          columns={columns}
          data={schedules}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={CalendarClock}
              title="No schedules found"
              description="Try adjusting your filters or add a new schedule for this route."
              action={
                <Button asChild>
                  <Link to={`/schedules/${routeId}/new`}>
                    <Plus />
                    Add Schedule
                  </Link>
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
            pageSize={SCHEDULE_PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </Card>

      <ConfirmAlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        tone={isActivating ? 'primary' : 'destructive'}
        icon={CalendarClock}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          {
            label: 'Schedule',
            value: statusTarget
              ? `${statusTarget.startTimeLabel} → ${statusTarget.reachTimeLabel}`
              : 'N/A',
          },
          { label: 'Vehicle', value: statusTarget?.vehicle?.vehicleNumber || 'N/A' },
          { label: 'Driver', value: statusTarget?.driver?.fullName || 'N/A' },
        ]}
        title="Update Schedule Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the schedule status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />
    </PageContainer>
  );
}
