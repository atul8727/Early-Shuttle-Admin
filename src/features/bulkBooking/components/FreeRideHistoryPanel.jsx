import { format } from 'date-fns';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gift,
  History,
  RotateCcw,
  X,
} from 'lucide-react';
import { DataTable } from '@/components/data-display/DataTable';
import { StatCard } from '@/components/data-display/StatCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SearchInput } from '@/components/forms/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { Input } from '@/components/ui/Input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { Tooltip } from '@/components/ui/Tooltip';
import {
  FREE_RIDE_HISTORY_ACTIONS,
  FREE_RIDE_HISTORY_SOURCES,
} from '@/config/bulkBooking/bulkBooking.config';
import { useFreeRideHistory } from '@/hooks/bulkBooking/useFreeRideHistory';
import { formatNumber } from '@/lib/format';

function formatHistoryDate(value, pattern = 'dd MMM yyyy, hh:mm a', fallback = '—') {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : format(parsed, pattern);
}

function getActionBadgeVariant(action) {
  const upper = String(action || '').toUpperCase();
  if (upper === 'ASSIGNED') return 'info';
  if (upper === 'USED') return 'success';
  if (upper === 'EXPIRED') return 'destructive';
  return 'neutral';
}

export function FreeRideHistoryPanel({ active = true, userId = '', onClearUserId }) {
  const {
    summary,
    logs,
    pagination,
    page,
    setPage,
    filters,
    setFilter,
    clearFilters,
    dateRangeError,
    loading,
    error,
    refetch,
  } = useFreeRideHistory({ enabled: active, initialUserId: userId });

  const hasFilters = Boolean(
    filters.fromDate ||
      filters.toDate ||
      filters.action ||
      filters.source ||
      filters.search.trim() ||
      filters.userId,
  );

  const handleClearAll = () => {
    clearFilters();
    if (userId) onClearUserId?.();
  };

  const handleClearUserFilter = () => {
    setFilter('userId', '');
    onClearUserId?.();
  };

  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.total_pages ?? 1;
  const totalRecords = pagination?.total ?? 0;

  const columns = [
    {
      key: 'createdAt',
      header: 'Date & time',
      className: 'whitespace-nowrap text-xs font-medium text-foreground',
      cell: (log) => formatHistoryDate(log.createdAt, 'dd MMM yyyy, hh:mm a', '—'),
    },
    {
      key: 'user',
      header: 'User',
      className: 'min-w-44',
      cell: (log) => (
        <div className="space-y-0.5">
          <p className="font-semibold text-foreground">{log.userName || '—'}</p>
          <p className="text-xs text-muted-foreground">{log.phoneNumber || '—'}</p>
          {log.email ? <p className="text-xs text-muted-foreground">{log.email}</p> : null}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      className: 'whitespace-nowrap',
      cell: (log) => (
        <Badge variant={getActionBadgeVariant(log.action)}>{log.action || '—'}</Badge>
      ),
    },
    {
      key: 'quantity',
      header: 'Quantity',
      align: 'center',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (log) => formatNumber(log.quantity),
    },
    {
      key: 'remainingQuantity',
      header: 'Remaining',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (log) => formatNumber(log.remainingQuantity),
    },
    {
      key: 'source',
      header: 'Source',
      className: 'whitespace-nowrap text-xs font-medium text-foreground',
      cell: (log) => log.source || '—',
    },
    {
      key: 'reason',
      header: 'Reason',
      className: 'max-w-48',
      cell: (log) =>
        log.reason ? (
          <Tooltip content={log.reason}>
            <span className="block max-w-44 truncate text-xs text-muted-foreground">
              {log.reason}
            </span>
          </Tooltip>
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: 'bookingId',
      header: 'Booking ID',
      className: 'whitespace-nowrap',
      cell: (log) =>
        log.bookingId ? (
          <CopyableText value={log.bookingId} maxLength={12} label="Booking ID" />
        ) : (
          <span className="text-xs text-muted-foreground">—</span>
        ),
    },
    {
      key: 'expiresAt',
      header: 'Expires',
      className: 'whitespace-nowrap text-xs text-muted-foreground',
      cell: (log) =>
        log.expiresAt ? formatHistoryDate(log.expiresAt, 'dd MMM yyyy', 'No expiry') : 'No expiry',
    },
    {
      key: 'assignedByName',
      header: 'Assigned by',
      className: 'whitespace-nowrap text-xs text-foreground',
      cell: (log) => log.assignedByName || '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total assigned"
          value={formatNumber(summary.totalAssigned)}
          icon={Gift}
          tone="info"
          loading={loading}
        />
        <StatCard
          label="Total used"
          value={formatNumber(summary.totalUsed)}
          icon={CheckCircle2}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="Total expired"
          value={formatNumber(summary.totalExpired)}
          icon={Clock}
          tone="destructive"
          loading={loading}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="space-y-3 border-b border-border px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={filters.search}
              onChange={(event) => setFilter('search', event.target.value)}
              onClear={() => setFilter('search', '')}
              placeholder="Search"
              className="w-full sm:w-64"
            />

            <Input
              icon={Calendar}
              type="date"
              aria-label="From date"
              title="From date"
              containerClassName="w-full sm:w-44"
              value={filters.fromDate}
              onChange={(event) => setFilter('fromDate', event.target.value)}
            />

            <Input
              icon={Calendar}
              type="date"
              aria-label="To date"
              title="To date"
              containerClassName="w-full sm:w-44"
              value={filters.toDate}
              onChange={(event) => setFilter('toDate', event.target.value)}
            />

            <Select
              value={filters.action || 'ALL'}
              onValueChange={(val) => setFilter('action', val === 'ALL' ? '' : val)}
            >
              <SelectTrigger className="w-full sm:w-40" aria-label="Filter by action">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Actions</SelectItem>
                {FREE_RIDE_HISTORY_ACTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.source || 'ALL'}
              onValueChange={(val) => setFilter('source', val === 'ALL' ? '' : val)}
            >
              <SelectTrigger className="w-full sm:w-36" aria-label="Filter by source">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Sources</SelectItem>
                {FREE_RIDE_HISTORY_SOURCES.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {filters.userId ? (
              <Badge variant="primary" className="gap-1.5 py-1">
                <span>Filtered by user</span>
                <button
                  type="button"
                  onClick={handleClearUserFilter}
                  aria-label="Clear user filter"
                  className="rounded-full p-0.5 hover:bg-primary/20"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ) : null}

            {hasFilters ? (
              <Button type="button" variant="ghost" size="sm" onClick={handleClearAll}>
                <RotateCcw />
                Clear filters
              </Button>
            ) : null}
          </div>

          {dateRangeError ? (
            <div className="flex items-center gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
              <AlertCircle className="size-4 shrink-0" />
              <span>{dateRangeError}</span>
            </div>
          ) : null}
        </div>

        <DataTable
          columns={columns}
          data={logs}
          loading={loading}
          error={error}
          onRetry={refetch}
          emptyState={
            <EmptyState
              icon={History}
              title="No history found"
              description={
                hasFilters
                  ? 'Try adjusting your date range, action, source, or search filters.'
                  : 'Free ride assignment and usage logs will appear here.'
              }
            />
          }
        />

        {!error && !dateRangeError ? (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row sm:px-6">
            <p className="text-sm text-muted-foreground">
              {formatNumber(totalRecords)} records · Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ChevronLeft />
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loading || totalPages <= 1 || currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
                <ChevronRight />
              </Button>
            </div>
          </div>
        ) : null}
      </Card>
    </div>
  );
}
