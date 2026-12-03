import { Download, Pencil, RotateCcw, Ticket } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { CopyableText } from '@/components/ui/CopyableText';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { PASS_PAGE_SIZE, PASS_STATUS_OPTIONS } from '@/config/passes/passes.config';
import { RoutesCell } from '@/features/passes/components/RoutesCell';
import { usePasses } from '@/hooks/passes/usePasses';
import { downloadBlob, formatCurrency } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { passesService } from '@/services/passes/passes.service';

export function PassesPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [statusTarget, setStatusTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      tab: 'pass',
      page,
      limit: PASS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = usePasses(query);
  const passes = data?.passes ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || status !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      await passesService.update(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.name || 'Pass'} is now ${nextActive ? 'active' : 'inactive'}.`,
      );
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
      const blob = await passesService.export();
      downloadBlob(blob, 'pass.csv');
      toast.success('Passes CSV downloaded.');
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
      key: 'passNumber',
      header: 'Pass ID',
      className: 'whitespace-nowrap',
      cell: (pass) => (
        <CopyableText
          value={pass.passNumber || pass.id}
          maxLength={10}
          label="Pass ID"
        />
      ),
    },
    {
      key: 'name',
      header: 'Pass Name',
      className: 'min-w-44 font-semibold text-foreground',
      cell: (pass) => pass.name || 'N/A',
    },
    {
      key: 'routes',
      header: 'Route',
      className: 'min-w-72',
      cell: (pass) => <RoutesCell routes={pass.routes} />,
    },
    {
      key: 'amount',
      header: 'Amount',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (pass) => (pass.price !== null ? formatCurrency(pass.price) : 'N/A'),
    },
    {
      key: 'duration',
      header: 'Pass Type',
      className: 'whitespace-nowrap text-foreground',
      cell: (pass) => pass.duration || 'N/A',
    },
    {
      key: 'rides',
      header: 'Rides',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (pass) => pass.rides ?? 'N/A',
    },
    {
      key: 'pricePerRide',
      header: 'Price Per Ride',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (pass) => (pass.pricePerRide !== null ? formatCurrency(pass.pricePerRide) : 'N/A'),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (pass) => (
        <Switch
          checked={pass.isActive}
          disabled={busyId === pass.id}
          onCheckedChange={() => setStatusTarget(pass)}
          aria-label={`Set ${pass.name || 'pass'} ${pass.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (pass) => (
        <Button asChild size="sm">
          <Link to={`/passes/${pass.id}/edit`}>
            <Pencil />
            Edit
          </Link>
        </Button>
      ),
    },
  ];

  return (
    <>
      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Ticket className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">Pass</h2>
              <p className="text-xs text-muted-foreground">
                View and manage shuttle pass plans, pricing, rides, and assigned routes.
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
          searchPlaceholder="Search Pass"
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
                  {PASS_STATUS_OPTIONS.map((option) => (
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
          className="min-w-[1060px]"
          columns={columns}
          data={passes}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Ticket}
              title="No passes found"
              description="Try adjusting your search or status filter."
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

      <ConfirmAlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        tone={isActivating ? 'primary' : 'destructive'}
        icon={Ticket}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          { label: 'Pass Name', value: statusTarget?.name || 'N/A' },
          { label: 'Pass ID', value: statusTarget?.passNumber || statusTarget?.id || 'N/A' },
          { label: 'Type', value: statusTarget?.duration || 'N/A' },
        ]}
        title="Update Pass Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change this pass status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
