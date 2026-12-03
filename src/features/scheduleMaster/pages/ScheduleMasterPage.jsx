import { Bus, Download, Eye, MapPin } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { ROUTE_PAGE_SIZE, ROUTE_STATUS_OPTIONS } from '@/config/routeManagement/routeManagement.config';
import { useRouteManagement } from '@/hooks/routeManagement/useRouteManagement';
import { downloadBlob } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

export default function ScheduleMasterPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [exporting, setExporting] = useState(false);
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

  const exportRoutes = async () => {
    setExporting(true);
    try {
      const blob = await routeManagementService.export();
      downloadBlob(blob, 'routes.csv');
      toast.success('Routes CSV downloaded.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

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
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" />
            <span>{route.totalStops} stops</span>
          </p>
        </div>
      ),
    },
    {
      key: 'routeCode',
      header: 'Route Code',
      className: 'whitespace-nowrap font-medium',
      cell: (route) => route.routeCode ?? 'N/A',
    },
    {
      key: 'type',
      header: 'Route Type',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <Badge variant={route.routeType === 'B2B' ? 'accent' : 'neutral'}>
          {route.routeType || 'N/A'}
        </Badge>
      ),
    },
    {
      key: 'schedules',
      header: 'Number of Schedule',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <div className="inline-flex items-center gap-1.5 font-medium text-foreground">
          <Bus className="size-3.5 text-primary-text" />
          <span>{route.activeSchedules}</span>
          <span className="text-xs text-muted-foreground">
            ({route.totalSchedules} total)
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <Badge variant={route.isActive ? 'success' : 'neutral'}>
          {route.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (route) => (
        <Button asChild size="sm" variant="secondary">
          <Link to={`/schedules/${route.id}`}>
            <Eye />
            View Schedules
          </Link>
        </Button>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Schedule Master"
        description="Manage shuttle routes, schedules, and pricing."
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-6">
          <h2 className="font-display text-base font-semibold text-foreground">
            Ride Management
          </h2>
          <p className="text-xs text-muted-foreground">
            Manage bus schedules, routes, and trip assignments.
          </p>
        </div>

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
            <Button variant="primary" loading={exporting} onClick={exportRoutes}>
              <Download />
              Export CSV
            </Button>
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
              icon={Bus}
              title="No routes found"
              description="Try a different search or status filter."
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
    </PageContainer>
  );
}
