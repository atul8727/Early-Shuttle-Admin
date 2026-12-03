import { BadgePercent, Pencil, Plus, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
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
import {
  CUSTOM_PASS_PAGE_SIZE,
  CUSTOM_PASS_STATUS_OPTIONS,
} from '@/config/customPasses/customPasses.config';
import { useCustomPasses } from '@/hooks/customPasses/useCustomPasses';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { customPassesService } from '@/services/customPasses/customPasses.service';

export function CustomPassesPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [statusTarget, setStatusTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: CUSTOM_PASS_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useCustomPasses(query);
  const customPassTypes = data?.customPassTypes ?? [];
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
      await customPassesService.update(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.name || 'Custom pass'} is now ${nextActive ? 'active' : 'inactive'}.`,
      );
      setStatusTarget(null);
      refresh();
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError));
    } finally {
      setBusyId(null);
    }
  };

  const nextStatusLabel = statusTarget?.isActive ? 'INACTIVE' : 'ACTIVE';
  const isActivating = nextStatusLabel === 'ACTIVE';

  const columns = [
    {
      key: 'customPassTypeNumber',
      header: 'Custom Pass ID',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <CopyableText
          value={item.customPassTypeNumber || item.id}
          maxLength={10}
          label="Custom Pass ID"
        />
      ),
    },
    {
      key: 'name',
      header: 'Custom Pass name',
      className: 'min-w-48 font-semibold text-foreground',
      cell: (item) => item.name || 'N/A',
    },
    {
      key: 'validityPeriod',
      header: 'Validity Period',
      className: 'whitespace-nowrap text-foreground',
      cell: (item) =>
        item.validityPeriod !== null && item.validityPeriod !== undefined
          ? `${item.validityPeriod} days`
          : 'N/A',
    },
    {
      key: 'rides',
      header: 'Rides',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => item.rides ?? 'N/A',
    },
    {
      key: 'carryForwardEnabled',
      header: 'Carry Forward',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={item.carryForwardEnabled ? 'success' : 'neutral'}>
          {item.carryForwardEnabled ? 'Yes' : 'No'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Switch
          checked={item.isActive}
          disabled={busyId === item.id}
          onCheckedChange={() => setStatusTarget(item)}
          aria-label={`Set ${item.name || 'custom pass'} ${item.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Button asChild size="sm">
          <Link to={`/custom-passes/${item.id}/edit`}>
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
        <div className="flex items-start gap-3 border-b border-border px-6 py-4">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <BadgePercent className="size-4" />
          </span>
          <div>
            <h2 className="font-display text-base font-semibold text-foreground">Custom Pass</h2>
            <p className="text-xs text-muted-foreground">
              Manage custom pass types, validity periods, and ride templates used in Pass plans.
            </p>
          </div>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search custom pass by name"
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
                  {CUSTOM_PASS_STATUS_OPTIONS.map((option) => (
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
          columns={columns}
          data={customPassTypes}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={BadgePercent}
              title="No custom passes found"
              description="Try adjusting your search or status filter, or add a new custom pass."
              action={
                <Button asChild>
                  <Link to={ROUTES.customPassCreate}>
                    <Plus />
                    Add Custom Pass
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
            pageSize={CUSTOM_PASS_PAGE_SIZE}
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
        icon={BadgePercent}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          { label: 'Custom Pass Name', value: statusTarget?.name || 'N/A' },
          {
            label: 'Validity',
            value:
              statusTarget?.validityPeriod !== null && statusTarget?.validityPeriod !== undefined
                ? `${statusTarget.validityPeriod} days`
                : 'N/A',
          },
          { label: 'Rides', value: statusTarget?.rides ?? 'N/A' },
        ]}
        title="Update Custom Pass Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change this custom pass status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
