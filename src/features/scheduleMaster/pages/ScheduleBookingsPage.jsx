import {
  ArrowLeft,
  Bus,
  CalendarCheck,
  Eye,
  Pencil,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  BOOKING_STATS_CLIENT_FILTERS,
  BOOKING_STATS_STATUS_OPTIONS,
  SCHEDULE_PAGE_SIZE,
} from '@/config/scheduleMaster/scheduleMaster.config';
import { BookingDateRangePicker } from '@/features/scheduleMaster/components/BookingDateRangePicker';
import { CapacityEditDialog } from '@/features/scheduleMaster/components/CapacityEditDialog';
import { useSchedule } from '@/hooks/scheduleMaster/useSchedule';
import { useScheduleBookingStats } from '@/hooks/scheduleMaster/useScheduleBookingStats';

function getAvailabilityVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'AVAILABLE') return 'success';
  if (upper === 'COMPLETED' || upper === 'COMPLETE') return 'info';
  if (upper === 'FULL' || upper === 'LIMITED') return 'warning';
  if (upper === 'UNAVAILABLE' || upper === 'CANCELLED') return 'destructive';
  return 'neutral';
}

export default function ScheduleBookingsPage() {
  const { routeId, scheduleId } = useParams();
  const [page, setPage] = useState(1);
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [capacityTarget, setCapacityTarget] = useState(null);

  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const deferredSearch = useDeferredValue(search);

  const { data: schedule } = useSchedule(scheduleId);
  const { data, loading, error, refresh } = useScheduleBookingStats(scheduleId, {
    page,
    limit: SCHEDULE_PAGE_SIZE,
    from: fromDate,
    to: toDate,
  });

  const stats = useMemo(() => data?.stats ?? [], [data?.stats]);
  const pagination = data?.pagination ?? null;

  const availabilityOptions = useMemo(() => {
    const baseValues = new Set(BOOKING_STATS_STATUS_OPTIONS.map((item) => item.value));
    const extras = stats
      .map((item) => item.vehicleAvailabilityStatus)
      .filter((val) => val && val !== 'N/A' && !baseValues.has(String(val).toUpperCase()))
      .map((val) => ({ value: val, label: val }));
    return [...BOOKING_STATS_STATUS_OPTIONS, ...extras];
  }, [stats]);

  const filteredStats = useMemo(() => {
    if (!BOOKING_STATS_CLIENT_FILTERS) return stats;
    const term = deferredSearch.trim().toLowerCase();
    return stats.filter((item) => {
      if (availabilityFilter !== 'ALL') {
        const target = availabilityFilter.toUpperCase();
        const itemAvailability = String(item.vehicleAvailabilityStatus || '').toUpperCase();
        if (target === 'COMPLETED') {
          if (!item.isCompleted && itemAvailability !== 'COMPLETED') return false;
        } else if (target === 'AVAILABLE') {
          if (item.isCompleted || itemAvailability !== 'AVAILABLE') return false;
        } else if (itemAvailability !== target) {
          return false;
        }
      }
      if (!term) return true;
      return (
        String(item.date).toLowerCase().includes(term) ||
        String(item.dateLabel).toLowerCase().includes(term) ||
        String(item.dayLabel).toLowerCase().includes(term) ||
        String(item.vehicleAvailabilityStatus).toLowerCase().includes(term) ||
        String(item.status).toLowerCase().includes(term)
      );
    });
  }, [availabilityFilter, deferredSearch, stats]);

  const rows = BOOKING_STATS_CLIENT_FILTERS ? filteredStats : stats;
  const hasClientFilters =
    BOOKING_STATS_CLIENT_FILTERS && (Boolean(search.trim()) || availabilityFilter !== 'ALL');
  const hasDateFilter = Boolean(fromDate || toDate);

  const resetClientFilters = () => {
    setPage(1);
    setSearch('');
    setAvailabilityFilter('ALL');
  };

  const handleApplyDates = ({ from, to }) => {
    setFromDate(from);
    setToDate(to);
    setPage(1);
  };

  const handleClearDates = () => {
    setFromDate('');
    setToDate('');
    setPage(1);
  };

  const handleCapacityEdit = (stat) => {
    if (!stat || stat.isCompleted) return;
    setCapacityTarget(stat);
  };

  const effectiveRouteId = routeId || schedule?.routeId;
  const scheduleHeaderSubtitle = schedule
    ? `${schedule.route?.name || 'Route'} · ${schedule.vehicle?.vehicleNumber || 'N/A'}`
    : '';

  const columns = [
    {
      key: 'date',
      header: 'Date',
      className: 'min-w-40',
      cell: (stat) => (
        <div>
          <p className="font-semibold text-foreground">{stat.dateLabel || stat.date || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {stat.dayLabel && stat.dayLabel !== 'N/A'
              ? `${stat.dayLabel} · ${stat.date}`
              : stat.date || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'totalBookings',
      header: 'Total Bookings',
      align: 'center',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (stat) => stat.totalBookings,
    },
    {
      key: 'totalSeatingCapacity',
      header: 'Seating Capacity',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (stat) => `${stat.totalSeatingCapacity} seats`,
    },
    {
      key: 'availableSeats',
      header: 'Available Seats',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (stat) => `${stat.availableSeats} seats`,
    },
    {
      key: 'vehicleAvailabilityStatus',
      header: 'Availability Status',
      className: 'whitespace-nowrap',
      cell: (stat) => {
        const showSeparateStatus =
          stat.status &&
          String(stat.status).toUpperCase() !==
            String(stat.vehicleAvailabilityStatus || '').toUpperCase();
        return (
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge variant={getAvailabilityVariant(stat.vehicleAvailabilityStatus)}>
              {stat.vehicleAvailabilityStatus || 'N/A'}
            </Badge>
            {showSeparateStatus ? (
              <Badge variant={getAvailabilityVariant(stat.status)}>{stat.status}</Badge>
            ) : null}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-48',
      cell: (stat) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/schedules/${effectiveRouteId}/${scheduleId}/bookings/${stat.date}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button
            type="button"
            size="sm"
            variant="primary"
            disabled={stat.isCompleted}
            title={
              stat.isCompleted
                ? 'Capacity cannot be edited for completed schedules.'
                : undefined
            }
            onClick={() => handleCapacityEdit(stat)}
          >
            <Pencil />
            Capacity Edit
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Schedule Bookings"
        description="View upcoming date-wise booking statistics, seating capacity, and passenger bookings."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/schedules/${effectiveRouteId}`}>
                <ArrowLeft />
                Back to schedules
              </Link>
            </Button>
            {schedule?.id ? (
              <Button asChild variant="secondary">
                <Link to={`/schedules/${effectiveRouteId}/${schedule.id}`}>
                  <Eye />
                  View Schedule
                </Link>
              </Button>
            ) : null}
          </>
        }
      />

      {schedule ? (
        <Card className="mb-6 border-primary/30 bg-primary-soft/35">
          <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Bus className="size-5" />
              </span>
              <div>
                <p className="font-display text-base font-semibold text-foreground">
                  {scheduleHeaderSubtitle}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {schedule.startTimeLabel} → {schedule.reachTimeLabel} · Driver:{' '}
                  {schedule.driver?.fullName || 'N/A'}
                  {schedule.vehicle?.seatingCapacity !== null
                    ? ` · ${schedule.vehicle.seatingCapacity} seats`
                    : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={schedule.scheduleType === 'REVERSE' ? 'accent' : 'neutral'}>
                {schedule.scheduleType || 'N/A'}
              </Badge>
              <Badge variant={schedule.isActive ? 'success' : 'neutral'}>
                {schedule.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex items-start gap-3 border-b border-border px-6 py-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <CalendarCheck className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Booking Statistics
            </h2>
            <p className="text-xs text-muted-foreground">
              Inspect date-wise bookings and seating availability for this schedule.
            </p>
          </div>
        </div>

        <TableToolbar
          search={BOOKING_STATS_CLIENT_FILTERS ? search : undefined}
          onSearchChange={
            BOOKING_STATS_CLIENT_FILTERS
              ? (val) => {
                  setSearch(val);
                }
              : undefined
          }
          searchPlaceholder="Search by date, day, or status"
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <BookingDateRangePicker
                scheduleId={scheduleId}
                fromDate={fromDate}
                toDate={toDate}
                onApply={handleApplyDates}
                onClear={handleClearDates}
              />

              {BOOKING_STATS_CLIENT_FILTERS ? (
                <>
                  <Select
                    value={availabilityFilter}
                    onValueChange={(val) => {
                      setAvailabilityFilter(val);
                    }}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {availabilityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {hasClientFilters ? (
                    <Button type="button" variant="ghost" size="sm" onClick={resetClientFilters}>
                      <RotateCcw />
                      Reset
                    </Button>
                  ) : null}
                </>
              ) : null}
            </div>
          }
          actions={
            <Button type="button" variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={loading ? 'animate-spin' : ''} />
              Refresh
            </Button>
          }
        />

        <DataTable
          columns={columns}
          data={rows}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={CalendarCheck}
              title="No booking statistics found"
              description={
                hasDateFilter || hasClientFilters
                  ? 'Try adjusting your date range or filters.'
                  : 'No upcoming booking statistics are available for this schedule yet.'
              }
            />
          }
        />

        {!error && pagination && pagination.totalPages > 1 ? (
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            totalItems={pagination.total}
            pageSize={pagination.limit}
            onPageChange={setPage}
          />
        ) : null}
      </Card>

      <CapacityEditDialog
        key={`${capacityTarget?.id ?? 'none'}-${Boolean(capacityTarget)}`}
        open={Boolean(capacityTarget)}
        onOpenChange={(nextOpen) => {
          if (!nextOpen) setCapacityTarget(null);
        }}
        scheduleId={scheduleId}
        subtitle={scheduleHeaderSubtitle}
        stat={capacityTarget}
        onSuccess={refresh}
      />
    </PageContainer>
  );
}
