import { format } from 'date-fns';
import {
  AlarmClock,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Download,
  Ticket,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/DataTable';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDashboardExpiringPasses } from '@/hooks/dashboard/useDashboardExpiringPasses';
import { formatCurrency, formatNumber } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { dashboardService } from '@/services/dashboard/dashboard.service';
import { downloadBlob } from '@/utils/downloadBlob';

function formatPassDate(value, fallback = '—') {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return format(parsed, 'dd MMM yyyy');
}

function getPassStatusVariant(status) {
  const upper = String(status || '').toUpperCase();
  if (upper === 'ACTIVE') return 'success';
  if (upper === 'DISABLED') return 'destructive';
  if (upper === 'EXPIRED') return 'warning';
  return 'neutral';
}

const PANEL_META = {
  'expiring-today': {
    icon: AlarmClock,
    title: 'Expiring today',
    subtitle: 'Purchased passes expiring today.',
    badgeClass:
      'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-warning',
    emptyTitle: 'No passes expiring today',
    emptyDescription: 'No purchased passes are expiring today.',
    exportPasses: dashboardService.exportExpiringTodayPasses,
    filenamePrefix: 'expiring-today-passes',
    successToast: 'Expiring today passes CSV downloaded.',
  },
  'expiring-this-week': {
    icon: CalendarClock,
    title: 'Expiring this week',
    subtitle: 'Purchased passes expiring this week.',
    badgeClass:
      'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-info/12 text-info',
    emptyTitle: 'No passes expiring this week',
    emptyDescription: 'No purchased passes are expiring this week.',
    exportPasses: dashboardService.exportExpiringThisWeekPasses,
    filenamePrefix: 'expiring-this-week-passes',
    successToast: 'Expiring this week passes CSV downloaded.',
  },
};

export function PassListPanel({ kind, onClose }) {
  const { passes, pagination, page, type, setPage, loading, error, refetch } =
    useDashboardExpiringPasses(kind);
  const [exporting, setExporting] = useState(false);

  const meta = PANEL_META[kind] ?? PANEL_META['expiring-today'];
  const Icon = meta.icon;

  const handleExport = async () => {
    if (!meta.exportPasses || exporting) return;
    setExporting(true);
    try {
      const blob = await meta.exportPasses({ type });
      downloadBlob(blob, `${meta.filenamePrefix}-${format(new Date(), 'yyyy-MM-dd')}.csv`);
      toast.success(meta.successToast);
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.total_pages ?? 0;
  const totalPasses = pagination?.total ?? 0;

  const columns = [
    {
      key: 'userPassNumber',
      header: 'Pass #',
      className: 'whitespace-nowrap font-semibold tabular-nums text-foreground',
      cell: (item) => (item.userPassNumber ? `#${item.userPassNumber}` : '—'),
    },
    {
      key: 'user',
      header: 'User',
      className: 'min-w-44',
      cell: (item) => (
        <div>
          <p className="font-semibold text-foreground">{item.name || '—'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.phoneNumber || item.email || '—'}
          </p>
        </div>
      ),
    },
    {
      key: 'passName',
      header: 'Pass',
      className: 'min-w-52',
      cell: (item) => (
        <div>
          <p className="font-medium text-foreground">{item.passName || '—'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {item.isCustom
              ? item.customPassTypeName || 'Custom Pass'
              : item.duration || 'Standard Pass'}
          </p>
        </div>
      ),
    },
    {
      key: 'validUntil',
      header: 'Validity',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <div>
          <p className="text-foreground">Ends {formatPassDate(item.validUntil)}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            From {formatPassDate(item.validFrom)}
          </p>
        </div>
      ),
    },
    {
      key: 'rides',
      header: 'Rides',
      align: 'right',
      className: 'whitespace-nowrap tabular-nums',
      cell: (item) => (
        <div>
          <p className="font-semibold text-foreground">
            {formatNumber(item.ridesRemaining)} / {formatNumber(item.totalRides)}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {formatNumber(item.ridesUsed)} used
          </p>
        </div>
      ),
    },
    {
      key: 'amountPaid',
      header: 'Amount',
      align: 'right',
      className: 'whitespace-nowrap font-semibold tabular-nums text-foreground',
      cell: (item) => formatCurrency(item.amountPaid),
    },
    {
      key: 'status',
      header: 'Status',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={getPassStatusVariant(item.status)}>{item.status || '—'}</Badge>
      ),
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span className={meta.badgeClass}>
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">{meta.title}</h3>
            <p className="text-xs text-muted-foreground">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="primary"
            size="sm"
            loading={exporting}
            disabled={exporting}
            onClick={handleExport}
          >
            <Download />
            Export CSV
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            <X />
            Close
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={passes}
        rowKey="id"
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyState={
          <EmptyState icon={Ticket} title={meta.emptyTitle} description={meta.emptyDescription} />
        }
      />

      {!error ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row sm:px-6">
          <p className="text-sm text-muted-foreground">
            {totalPages > 0
              ? `${formatNumber(totalPasses)} passes · Page ${currentPage} of ${totalPages}`
              : `${formatNumber(totalPasses)} passes`}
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
  );
}
