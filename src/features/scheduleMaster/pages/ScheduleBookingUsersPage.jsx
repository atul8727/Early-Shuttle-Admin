import {
  ArrowLeft,
  Bus,
  Eye,
  RefreshCw,
  RotateCcw,
  Users,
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
import { CopyableText } from '@/components/ui/CopyableText';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { SCHEDULE_PAGE_SIZE } from '@/config/scheduleMaster/scheduleMaster.config';
import { useSchedule } from '@/hooks/scheduleMaster/useSchedule';
import { useScheduleBookingUsers } from '@/hooks/scheduleMaster/useScheduleBookingUsers';
import { formatScheduleDate } from '@/services/scheduleMaster/scheduleMaster.mapper';

function getBookingStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (
    upper === 'COMPLETED' ||
    upper === 'CONFIRMED' ||
    upper === 'BOARDED' ||
    upper === 'PRESENT'
  ) {
    return 'success';
  }
  if (upper === 'UPCOMING' || upper === 'BOOKED' || upper === 'PENDING') {
    return 'info';
  }
  if (upper === 'ABSENT') return 'warning';
  if (upper.includes('CANCELLED') || upper === 'FAILED') return 'destructive';
  return 'neutral';
}

export default function ScheduleBookingUsersPage() {
  const { routeId, scheduleId, date } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const deferredSearch = useDeferredValue(search);

  const { data: schedule } = useSchedule(scheduleId);
  const { data, loading, error, refresh } = useScheduleBookingUsers(
    scheduleId,
    date,
    Boolean(scheduleId && date),
  );

  const bookings = useMemo(() => data?.bookings ?? [], [data?.bookings]);

  const statusOptions = useMemo(() => {
    const unique = new Set(bookings.map((item) => item.status).filter(Boolean));
    return ['ALL', ...Array.from(unique)];
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return bookings.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!term) return true;
      return (
        String(item.bookingId).toLowerCase().includes(term) ||
        String(item.name).toLowerCase().includes(term) ||
        String(item.phoneNumber).toLowerCase().includes(term) ||
        String(item.pickupStop).toLowerCase().includes(term) ||
        String(item.dropStop).toLowerCase().includes(term)
      );
    });
  }, [bookings, deferredSearch, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / SCHEDULE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedBookings = useMemo(() => {
    const start = (safePage - 1) * SCHEDULE_PAGE_SIZE;
    return filteredBookings.slice(start, start + SCHEDULE_PAGE_SIZE);
  }, [filteredBookings, safePage]);

  const hasFilters = Boolean(search.trim()) || statusFilter !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatusFilter('ALL');
  };

  const effectiveRouteId = routeId || schedule?.routeId;
  const dateLabel = data?.dateLabel || formatScheduleDate(date, 'dd MMM yyyy');
  const dayLabel = formatScheduleDate(date, 'EEEE');
  const totalUsers = data?.totalUsers ?? bookings.length;

  const columns = [
    {
      key: 'bookingId',
      header: 'Booking ID',
      className: 'whitespace-nowrap',
      cell: (user) => (
        <CopyableText value={user.bookingId} maxLength={12} label="Booking ID" />
      ),
    },
    {
      key: 'passenger',
      header: 'Passenger',
      className: 'min-w-44',
      cell: (user) => (
        <div>
          <p className="font-semibold text-foreground">{user.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user.phoneNumber || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'pickupStop',
      header: 'Pickup Stop',
      className: 'min-w-48 text-foreground',
      cell: (user) => user.pickupStop || 'N/A',
    },
    {
      key: 'dropStop',
      header: 'Drop Stop',
      className: 'min-w-48 text-foreground',
      cell: (user) => user.dropStop || 'N/A',
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (user) => (
        <Badge variant={getBookingStatusVariant(user.status)}>{user.status || 'N/A'}</Badge>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Booking Users"
        description={`${dateLabel}${dayLabel && dayLabel !== 'N/A' ? ` (${dayLabel})` : ''} · View passenger bookings, pickup/drop stops, and ride statuses.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/schedules/${effectiveRouteId}/${scheduleId}/bookings`}>
                <ArrowLeft />
                Back to bookings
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
                  {schedule.route?.name || 'Route'} · {schedule.vehicle?.vehicleNumber || 'N/A'}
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
              <Badge variant="primary">Total Users: {loading ? '...' : totalUsers}</Badge>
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Users className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Passenger Bookings
              </h2>
              <p className="text-xs text-muted-foreground">
                Manifest for {dateLabel} ({date || 'N/A'})
              </p>
            </div>
          </div>

          <Badge variant="primary">Total Users: {loading ? '...' : totalUsers}</Badge>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search booking ID, name, phone, or stop"
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={statusFilter}
                onValueChange={(val) => {
                  setPage(1);
                  setStatusFilter(val);
                }}
              >
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusOptions.map((option) => (
                    <SelectItem key={option} value={option}>
                      {option === 'ALL' ? 'All Status' : option}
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
            <Button type="button" variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={loading ? 'animate-spin' : ''} />
              Refresh
            </Button>
          }
        />

        <DataTable
          columns={columns}
          data={paginatedBookings}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Users}
              title="No booking users found"
              description={
                hasFilters
                  ? 'No passengers match the current search or status filter.'
                  : 'There are no user bookings recorded for this schedule on this date.'
              }
            />
          }
        />

        {!error && filteredBookings.length > 0 && (
          <Pagination
            page={safePage}
            totalPages={totalPages}
            totalItems={filteredBookings.length}
            pageSize={SCHEDULE_PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </Card>
    </PageContainer>
  );
}
