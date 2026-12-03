import { CalendarCheck, Download, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { BOOKINGS_PAGE_SIZE } from '@/config/bookings/bookings.config';
import {
  DateRangeFilter,
  buildBookingsDateQuery,
} from '@/features/bookings/components/DateRangeFilter';
import { useBookings } from '@/hooks/bookings/useBookings';
import { downloadBlob, formatCurrency } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import {
  formatBookingDate,
  formatBookingDateParts,
} from '@/services/bookings/bookings.mapper';
import { bookingsService } from '@/services/bookings/bookings.service';

function getRideStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'BOARDED' || upper === 'PRESENT' || upper === 'COMPLETED') return 'success';
  if (upper === 'ABSENT') return 'warning';
  if (upper === 'CANCELLED') return 'destructive';
  return 'neutral';
}

function getTripStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'COMPLETED') return 'success';
  if (upper === 'UPCOMING') return 'info';
  if (upper.includes('CANCELLED')) return 'destructive';
  return 'neutral';
}

function renderDateTimeCell(value) {
  const parts = formatBookingDateParts(value, 'dd/MM/yyyy', 'HH:mm:ss');
  if (!parts) return <span className="text-muted-foreground">N/A</span>;
  return (
    <div className="whitespace-nowrap text-xs">
      <p className="font-medium text-foreground">{parts.date}</p>
      <p className="text-muted-foreground">{parts.time}</p>
    </div>
  );
}

export function BookingsPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [exporting, setExporting] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const dateQuery = useMemo(
    () => buildBookingsDateQuery(dateRange.startDate, dateRange.endDate),
    [dateRange.endDate, dateRange.startDate],
  );

  const query = useMemo(
    () => ({
      page,
      limit: BOOKINGS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      ...dateQuery,
    }),
    [dateQuery, deferredSearch, page],
  );

  const { data, loading, error, refresh } = useBookings(query);
  const rides = data?.rides ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || Boolean(dateRange.startDate || dateRange.endDate);

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setDateRange({ startDate: '', endDate: '' });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await bookingsService.exportBookings(dateQuery);
      downloadBlob(blob, 'bookings.xlsx');
      toast.success('Bookings exported successfully.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      key: 'bookingId',
      header: 'Booking ID',
      className: 'whitespace-nowrap',
      cell: (ride) => (
        <div>
          <p className="font-semibold text-foreground">{ride.bookingId}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Booked: {formatBookingDate(ride.bookedAt, 'dd/MM/yyyy')}
          </p>
        </div>
      ),
    },
    {
      key: 'passenger',
      header: 'Passenger',
      className: 'min-w-44',
      cell: (ride) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">{ride.passenger?.name || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">{ride.passenger?.phoneNumber || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">{ride.passenger?.email || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'pickup',
      header: 'Pickup Location & Time',
      className: 'min-w-44',
      cell: (ride) => (
        <div>
          <p className="font-medium text-foreground">{ride.pickupStop?.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {ride.pickupStop?.estimatedArrivalTime || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'drop',
      header: 'Drop Location & Time',
      className: 'min-w-44',
      cell: (ride) => (
        <div>
          <p className="font-medium text-foreground">{ride.dropStop?.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {ride.dropStop?.estimatedArrivalTime || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'route',
      header: 'Route',
      className: 'min-w-56',
      cell: (ride) => (
        <div className="space-y-0.5">
          <p className="font-medium text-foreground">{ride.route?.name || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">
            Route Code: {ride.route?.routeCode ?? 'N/A'}
          </p>
          <p className="text-xs text-muted-foreground">
            Vehicle: {ride.vehicle?.vehicleNumber || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'rideDate',
      header: 'Ride Date',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (ride) => formatBookingDate(ride.rideDate, 'dd/MMM/yyyy'),
    },
    {
      key: 'bookedAt',
      header: 'Booked At',
      className: 'whitespace-nowrap',
      cell: (ride) => renderDateTimeCell(ride.bookedAt),
    },
    {
      key: 'boardedAt',
      header: 'Boarded At',
      className: 'whitespace-nowrap',
      cell: (ride) => renderDateTimeCell(ride.startedAt),
    },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (ride) => (ride.payment?.amount !== null ? formatCurrency(ride.payment.amount) : 'N/A'),
    },
    {
      key: 'payment',
      header: 'Payment',
      className: 'min-w-36 whitespace-nowrap',
      cell: (ride) => {
        const method = ride.payment?.paymentMethod || 'N/A';
        const subText =
          method === 'PASS' && ride.payment?.userPassNumber
            ? `Pass No: ${ride.payment.userPassNumber}`
            : ride.payment?.orderId
              ? `Order Id: ${ride.payment.orderId}`
              : method === 'PASS'
                ? 'Pass No: N/A'
                : 'Order Id: N/A';

        return (
          <div>
            <p className="font-semibold text-foreground">{method}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{subText}</p>
          </div>
        );
      },
    },
    {
      key: 'rideStatus',
      header: 'Ride Status',
      className: 'whitespace-nowrap',
      cell: (ride) => (
        <Badge variant={getRideStatusVariant(ride.userRideStatus)}>{ride.userRideStatus}</Badge>
      ),
    },
    {
      key: 'tripStatus',
      header: 'Trip Status',
      className: 'whitespace-nowrap',
      cell: (ride) => <Badge variant={getTripStatusVariant(ride.status)}>{ride.status}</Badge>,
    },
    {
      key: 'rescheduledCount',
      header: 'Rescheduled Count',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (ride) => ride.rescheduledCount,
    },
    {
      key: 'cancelledCount',
      header: 'Cancellation Count',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (ride) => ride.cancelledCount,
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <CalendarCheck className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Booking Management
            </h2>
            <p className="text-xs text-muted-foreground">
              View and manage all shuttle bookings, trip statuses, and passenger ride logs.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangeFilter
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onChange={(nextRange) => {
              setPage(1);
              setDateRange(nextRange);
            }}
          />
          <Button variant="primary" loading={exporting} onClick={handleExport}>
            <Download />
            {exporting ? 'Exporting...' : 'Export'}
          </Button>
        </div>
      </div>

      <TableToolbar
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        searchPlaceholder="Search booking history"
        filters={
          hasFilters ? (
            <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
              <RotateCcw />
              Reset
            </Button>
          ) : null
        }
      />

      <DataTable
        className="min-w-[1520px]"
        columns={columns}
        data={rides}
        loading={loading && !data}
        error={error}
        onRetry={refresh}
        emptyState={
          <EmptyState
            icon={CalendarCheck}
            title="No bookings found"
            description="Try adjusting your search keyword or selected date range."
          />
        }
      />

      {!error && (
        <Pagination
          page={pagination?.current_page ?? page}
          totalPages={pagination?.total_pages ?? 1}
          totalItems={pagination?.total_items}
          pageSize={BOOKINGS_PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
    </Card>
  );
}
