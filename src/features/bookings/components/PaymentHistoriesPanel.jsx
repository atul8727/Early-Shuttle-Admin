import { CreditCard, Download, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import {
  BOOKINGS_PAGE_SIZE,
  PAYMENT_STATUS_OPTIONS,
} from '@/config/bookings/bookings.config';
import {
  DateRangeFilter,
  buildPaymentsDateQuery,
} from '@/features/bookings/components/DateRangeFilter';
import { usePaymentHistory } from '@/hooks/bookings/usePaymentHistory';
import { downloadBlob } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { formatBookingDateParts } from '@/services/bookings/bookings.mapper';
import { bookingsService } from '@/services/bookings/bookings.service';

function getPaymentStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'SUCCESS') return 'success';
  if (upper === 'FAILED' || upper === 'CANCELLED') return 'destructive';
  if (upper === 'PENDING') return 'warning';
  if (upper === 'REFUNDED') return 'info';
  return 'neutral';
}

function renderDateTimeCell(value) {
  const parts = formatBookingDateParts(value, 'dd MMM yyyy', 'HH:mm:ss');
  if (!parts) return <span className="text-muted-foreground">N/A</span>;
  return (
    <div className="whitespace-nowrap text-xs">
      <p className="font-medium text-foreground">{parts.date}</p>
      <p className="text-muted-foreground">{parts.time}</p>
    </div>
  );
}

export function PaymentHistoriesPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [dateRange, setDateRange] = useState({ startDate: '', endDate: '' });
  const [exporting, setExporting] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const dateQuery = useMemo(
    () => buildPaymentsDateQuery(dateRange.startDate, dateRange.endDate),
    [dateRange.endDate, dateRange.startDate],
  );

  const query = useMemo(
    () => ({
      page,
      limit: BOOKINGS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      status: status === 'ALL' ? undefined : status,
      ...dateQuery,
    }),
    [dateQuery, deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = usePaymentHistory(query);
  const paymentHistories = data?.paymentHistories ?? [];
  const pagination = data?.pagination;

  const hasFilters =
    Boolean(search.trim()) ||
    status !== 'ALL' ||
    Boolean(dateRange.startDate && dateRange.endDate);

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
    setDateRange({ startDate: '', endDate: '' });
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await bookingsService.exportPaymentHistories(dateQuery);
      downloadBlob(blob, 'payment-history.xlsx');
      toast.success('Payment history exported successfully.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      key: 'orderId',
      header: 'Order Id',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => item.orderId,
    },
    {
      key: 'userDetails',
      header: 'User Details',
      className: 'min-w-48',
      cell: (item) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">{item.user?.name || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">{item.user?.phoneNumber || 'N/A'}</p>
          <p className="text-xs text-muted-foreground">{item.user?.email || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => (item.amountRaw ? `${item.currency} ${item.amountRaw}` : 'N/A'),
    },
    {
      key: 'netAmount',
      header: 'Net Amount',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => (item.netAmountRaw ? `${item.currency} ${item.netAmountRaw}` : 'N/A'),
    },
    {
      key: 'paymentGateway',
      header: 'Payment Gateway',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.paymentGateway,
    },
    {
      key: 'gatewayFee',
      header: 'Gateway Fee',
      className: 'whitespace-nowrap text-muted-foreground',
      cell: (item) => (item.gatewayFeeRaw ? `${item.currency} ${item.gatewayFeeRaw}` : 'N/A'),
    },
    {
      key: 'initiatedAt',
      header: 'Initiated At',
      className: 'whitespace-nowrap',
      cell: (item) => renderDateTimeCell(item.initiatedAt),
    },
    {
      key: 'completedAt',
      header: 'Completed At',
      className: 'whitespace-nowrap',
      cell: (item) => renderDateTimeCell(item.completedAt),
    },
    {
      key: 'status',
      header: 'Payment Status',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={getPaymentStatusVariant(item.status)}>{item.status}</Badge>
      ),
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <CreditCard className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">
              Payment Histories
            </h2>
            <p className="text-xs text-muted-foreground">
              View and manage all shuttle payment histories, gateway fees, and settlement statuses.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangeFilter
            requireBoth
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
        searchPlaceholder="Search payment history"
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
                {PAYMENT_STATUS_OPTIONS.map((option) => (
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
        className="min-w-[1120px]"
        columns={columns}
        data={paymentHistories}
        loading={loading && !data}
        error={error}
        onRetry={refresh}
        emptyState={
          <EmptyState
            icon={CreditCard}
            title="No payment records found"
            description="Try adjusting your search, payment status, or selected date range."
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
