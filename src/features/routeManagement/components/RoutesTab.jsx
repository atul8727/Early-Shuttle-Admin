import { Download, Eye, Pencil, Plus, Route as RouteIcon, Upload } from 'lucide-react';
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
import { ROUTE_PAGE_SIZE, ROUTE_STATUS_OPTIONS } from '@/config/routeManagement/routeManagement.config';
import { useRouteManagement } from '@/hooks/routeManagement/useRouteManagement';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeRouteDetail } from '@/services/routeManagement/routeManagement.mapper';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';
import { downloadBlob } from '@/utils/downloadBlob';
import { buildRouteStatusUpdatePayload } from '@/utils/routeManagement/routeManagement.schemas';

function formatToggleError(error) {
  const baseMessage = getErrorMessage(error);
  const details = error?.details;
  if (Array.isArray(details) && details.length > 0) {
    const first = details[0];
    const detailText =
      typeof first === 'string' ? first : first?.message || first?.msg || '';
    if (detailText && detailText !== baseMessage) {
      return `${baseMessage}: ${detailText}`;
    }
  }
  return baseMessage;
}

export function RoutesTab() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: ROUTE_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useRouteManagement(query);
  const routes = data?.routes ?? [];
  const pagination = data?.pagination;

  const updateSearch = (value) => {
    setPage(1);
    setSearch(value);
  };

  const updateStatusFilter = (nextStatus) => {
    setPage(1);
    setStatus(nextStatus);
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      const detailResponse = await routeManagementService.get(statusTarget.id);
      const detail = normalizeRouteDetail(detailResponse);
      const payload = buildRouteStatusUpdatePayload(detail, nextActive);
      await routeManagementService.update(statusTarget.id, payload);
      toast.success(
        `${statusTarget.name || 'Route'} is now ${nextActive ? 'active' : 'inactive'}.`,
      );
      setStatusTarget(null);
      refresh();
    } catch (toggleError) {
      toast.error(formatToggleError(toggleError));
    } finally {
      setBusyId(null);
    }
  };

  const exportRoutes = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const blob = await routeManagementService.export({
        search: search.trim() || undefined,
        is_active: status === 'ALL' ? undefined : status,
      });
      downloadBlob(blob, 'routes.csv');
      toast.success('Routes CSV downloaded.');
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
      key: 'id',
      header: 'Route ID',
      className: 'whitespace-nowrap',
      cell: (route) => <CopyableText value={route.id} maxLength={7} label="Route ID" />,
    },
    {
      key: 'name',
      header: 'Route Name',
      className: 'min-w-72',
      cell: (route) => (
        <div>
          <p className="font-semibold text-foreground">{route.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {route.totalStops} stops · {route.activeSchedules}/{route.totalSchedules} active schedules
          </p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <Badge variant={route.routeType === 'B2B' ? 'accent' : 'neutral'}>
          {route.routeType || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'routeCode',
      header: 'Route Code',
      className: 'whitespace-nowrap font-medium',
      cell: (route) => route.routeCode ?? 'N/A',
    },
    {
      key: 'distance',
      header: 'Distance',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <div>
          <p className="font-semibold text-foreground">
            {route.distance !== null ? `${route.distance} KM` : 'N/A'}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">{route.estimatedDurationLabel}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (route) => (
        <Switch
          checked={route.isActive}
          disabled={busyId === route.id}
          onCheckedChange={() => setStatusTarget(route)}
          aria-label={`Set ${route.name || 'route'} ${route.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-42',
      cell: (route) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/routes/${route.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/routes/${route.id}/edit`}>
              <Pencil />
              Edit
            </Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search routes"
          filters={
            <Select value={status} onValueChange={updateStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ROUTE_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
          actions={
            <>
              <Button asChild variant="outline">
                <Link to={ROUTES.routeImport}>
                  <Upload />
                  Import CSV
                </Link>
              </Button>
              <Button
                type="button"
                variant="primary"
                loading={exporting}
                disabled={exporting}
                onClick={exportRoutes}
              >
                <Download />
                Export CSV
              </Button>
            </>
          }
        />

        <DataTable
          columns={columns}
          data={routes}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={RouteIcon}
              title="No routes found"
              description="Try a different search or status filter."
              action={
                <Button asChild>
                  <Link to={ROUTES.routeCreate}>
                    <Plus />
                    Create Route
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
            pageSize={ROUTE_PAGE_SIZE}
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
        icon={RouteIcon}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          { label: 'Route Name', value: statusTarget?.name || 'N/A' },
          { label: 'Route Code', value: statusTarget?.routeCode ?? 'N/A' },
          { label: 'Type', value: statusTarget?.routeType || 'N/A' },
        ]}
        title="Update Route Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the route status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
