import { format } from 'date-fns';
import { Calendar, Download, Pencil, RotateCcw, Ticket } from 'lucide-react';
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
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import {
  PASS_PAGE_SIZE,
  PURCHASED_PASS_STATUS_OPTIONS,
} from '@/config/passes/passes.config';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { PurchasedPassEditDialog } from '@/features/passes/components/PurchasedPassEditDialog';
import { RoutesCell } from '@/features/passes/components/RoutesCell';
import { usePermission } from '@/hooks/auth/usePermission';
import { usePurchasedPasses } from '@/hooks/passes/usePurchasedPasses';
import { downloadBlob, formatCurrency } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { passesService } from '@/services/passes/passes.service';

function formatPassDate(value, pattern = 'dd MMM yyyy', fallback = 'N/A') {
  if (!value) return fallback;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? fallback : format(parsed, pattern);
}

function getPurchasedStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'ACTIVE') return 'success';
  if (upper === 'DISABLED') return 'destructive';
  if (upper === 'EXPIRED') return 'warning';
  return 'neutral';
}

export function PurchasedPassesPanel() {
  const canUpdatePurchasedPass = usePermission(PERMISSIONS.USER_PASS_UPDATE);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [exporting, setExporting] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      tab: 'purchasedPass',
      page,
      limit: PASS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      status: status === 'ALL' ? undefined : status,
      start_date: startDate || undefined,
      end_date: endDate || undefined,
    }),
    [deferredSearch, endDate, page, startDate, status],
  );

  const { data, loading, error, refresh } = usePurchasedPasses(query);
  const passes = data?.passes ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || status !== 'ALL' || Boolean(startDate) || Boolean(endDate);

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
    setStartDate('');
    setEndDate('');
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await passesService.exportPurchased();
      downloadBlob(blob, 'purchasedPass.csv');
      toast.success('Purchased passes CSV downloaded.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const columns = [
    {
      key: 'userPassNumber',
      header: 'Purchased Pass ID',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <CopyableText value={item.userPassNumber} maxLength={8} label="Purchased Pass ID" />
      ),
    },
    {
      key: 'passenger',
      header: 'Passenger',
      className: 'min-w-36',
      cell: (item) => (
        <div>
          <p className="font-semibold text-foreground">{item.user?.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.user?.phoneNumber || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'routes',
      header: 'Route',
      className: 'min-w-44 max-w-60',
      cell: (item) => <RoutesCell routes={item.routes} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => (item.pass?.price !== null ? formatCurrency(item.pass.price) : 'N/A'),
    },
    {
      key: 'purchasedDate',
      header: 'Purchased Date',
      className: 'whitespace-nowrap text-foreground',
      cell: (item) => formatPassDate(item.purchasedAt, 'dd MMM yyyy'),
    },
    {
      key: 'expiry',
      header: 'Expiry',
      className: 'whitespace-nowrap text-foreground',
      cell: (item) => formatPassDate(item.expiresAt, 'dd/MM/yyyy'),
    },

    
    {
      key: 'type',
      header: 'Type',
      className: 'whitespace-nowrap text-foreground',
      cell: (item) => item.pass?.duration || 'N/A',
    },

    {
      key: 'totalRides',
      header: 'Total Rides',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.totalRides ?? 'N/A',
    },

    {
      key: 'availed',
      header: 'Availed',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.ridesUsed,
    },
    {
      key: 'carryForward',
      header: 'Carry Forward',
      align: 'center',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.carryForwardedRides,
    },
    {
      key: 'remaining',
      header: 'Remaining',
      align: 'center',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => item.ridesRemaining,
    },
    {
      key: 'disabledAt',
      header: 'Disabled At',
      className: 'whitespace-nowrap text-muted-foreground',
      cell: (item) => formatPassDate(item.disabledAt, 'dd MMM yyyy', '-'),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (item) => <Badge variant={getPurchasedStatusVariant(item.status)}>{item.status}</Badge>,
    },
    ...(canUpdatePurchasedPass
      ? [
          {
            key: 'actions',
            header: 'Action',
            align: 'right',
            className: 'whitespace-nowrap',
            cell: (item) => (
              <Button type="button" size="sm" onClick={() => setEditTarget(item)}>
                <Pencil />
                Edit
              </Button>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <Card className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Ticket className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">Purchased Pass</h2>
            <p className="text-xs text-muted-foreground">
              Track user-purchased passes, validity, remaining rides, and pass statuses.
            </p>
          </div>
        </div>

        <Button variant="primary" loading={exporting} onClick={handleExport}>
          <Download />
          {exporting ? 'Exporting...' : 'Download'}
        </Button>
      </div>

      <TableToolbar
        search={search}
        onSearchChange={(val) => {
          setPage(1);
          setSearch(val);
        }}
        searchPlaceholder="Search purchased pass by user name, user email, pass id"
        filters={
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <Select
              value={status}
              onValueChange={(val) => {
                setPage(1);
                setStatus(val);
              }}
            >
              <SelectTrigger className="w-full sm:w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PURCHASED_PASS_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Input
              icon={Calendar}
              type="date"
              aria-label="Choose Start Date"
              title="Start Date"
              containerClassName="w-full sm:w-40"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => {
                setPage(1);
                setStartDate(event.target.value);
              }}
            />

            <Input
              icon={Calendar}
              type="date"
              aria-label="Choose End Date"
              title="End Date"
              containerClassName="w-full sm:w-40"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => {
                setPage(1);
                setEndDate(event.target.value);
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
      />

      <DataTable
        columns={columns}
        data={passes}
        loading={loading && !data}
        error={error}
        onRetry={refresh}
        emptyState={
          <EmptyState
            icon={Ticket}
            title="No purchased passes found"
            description="Try adjusting your search, status, or date filters."
          />
        }
      />

      {!error && (
        <Pagination
          page={pagination?.current_page ?? page}
          totalPages={pagination?.total_pages ?? 1}
          totalItems={pagination?.total_items}
          pageSize={PASS_PAGE_SIZE}
          onPageChange={setPage}
        />
      )}
      </Card>

      <PurchasedPassEditDialog
        key={editTarget?.id ?? 'closed'}
        open={Boolean(editTarget)}
        onOpenChange={(open) => {
          if (!open) setEditTarget(null);
        }}
        purchasedPass={editTarget}
        onSuccess={refresh}
      />
    </>
  );
}
