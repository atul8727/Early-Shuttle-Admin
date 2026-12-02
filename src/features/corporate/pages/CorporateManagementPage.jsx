import { format } from 'date-fns';
import { Building2, Download, Eye, Globe, Pencil, Plus } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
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
import {
  CORPORATE_PAGE_SIZE,
  CORPORATE_STATUS_OPTIONS,
} from '@/config/corporate/corporate.config';
import { OrganizationAnalytics } from '@/features/corporate/components/OrganizationAnalytics';
import { useCorporate } from '@/hooks/corporate/useCorporate';
import { downloadBlob } from '@/lib/format';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy');
};

export default function CorporateManagementPage() {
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
      limit: CORPORATE_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useCorporate(query);
  const organizations = data?.organizations ?? [];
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
      await corporateService.updateOrganization(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.name || 'Organization'} is now ${nextActive ? 'active' : 'inactive'}.`,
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
      const blob = await corporateService.exportOrganizations();
      downloadBlob(blob, 'cooperates.csv');
      toast.success('Organizations CSV downloaded.');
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
      header: 'Org ID',
      className: 'whitespace-nowrap',
      cell: (org) => <CopyableText value={org.id} maxLength={7} label="Organization ID" />,
    },
    {
      key: 'organization',
      header: 'Organization',
      className: 'min-w-60',
      cell: (org) => (
        <div>
          <p className="font-semibold text-foreground">{org.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{org.address || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'domain',
      header: 'Domain',
      className: 'whitespace-nowrap',
      cell: (org) =>
        org.domainName ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Globe className="size-3.5 text-primary-text" />
            {org.domainName}
          </span>
        ) : (
          'N/A'
        ),
    },
    {
      key: 'employees',
      header: 'Employees',
      align: 'right',
      cell: (org) => org.totalEmployees ?? 0,
    },
    {
      key: 'launchDate',
      header: 'Launch Date',
      className: 'whitespace-nowrap',
      cell: (org) => formatDate(org.launchDate),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (org) => (
        <Switch
          checked={org.isActive}
          disabled={busyId === org.id}
          onCheckedChange={() => setStatusTarget(org)}
          aria-label={`Set ${org.name || 'organization'} ${org.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-42',
      cell: (org) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/corporate/${org.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/corporate/${org.id}/edit`}>
              <Pencil />
              Edit
            </Link>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Corporate Management"
        description="Manage corporate organizations, domains, and employee access."
        actions={
          <Button asChild>
            <Link to={ROUTES.organizationCreate}>
              <Plus />
              Add Organization
            </Link>
          </Button>
        }
      />

      <OrganizationAnalytics analytics={data?.analytics} loading={loading && !data} />

      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search organization by name, domain or address"
          filters={
            <Select value={status} onValueChange={updateStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CORPORATE_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
          actions={
            <Button variant="primary" loading={exporting} onClick={handleExport}>
              <Download />
              Export CSV
            </Button>
          }
        />

        <DataTable
          columns={columns}
          data={organizations}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Building2}
              title="No organizations found"
              description="Try a different search or status filter."
              action={
                <Button asChild>
                  <Link to={ROUTES.organizationCreate}>
                    <Plus />
                    Add Organization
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
            pageSize={CORPORATE_PAGE_SIZE}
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
        icon={Building2}
        details={[
          { label: 'Organization', value: statusTarget?.name || 'N/A' },
          { label: 'Domain', value: statusTarget?.domainName || 'N/A' },
        ]}
        title="Update Organization Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the organization status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        loading={Boolean(busyId)}
        onConfirm={handleConfirmStatus}
      />
    </PageContainer>
  );
}
