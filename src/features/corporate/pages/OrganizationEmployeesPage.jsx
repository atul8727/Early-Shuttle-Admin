import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Mail,
  Pencil,
  Phone,
  Route as RouteIcon,
  Ticket,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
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
import { IconButton } from '@/components/ui/IconButton';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import {
  CORPORATE_PAGE_SIZE,
  CORPORATE_STATUS_OPTIONS,
} from '@/config/corporate/corporate.config';
import { BulkEmployeeUploadDialog } from '@/features/corporate/components/BulkEmployeeUploadDialog';
import { EmployeeAssignDialog } from '@/features/corporate/components/EmployeeAssignDialog';
import { useEmployees } from '@/hooks/corporate/useEmployees';
import { downloadBlob } from '@/lib/format';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

export default function OrganizationEmployeesPage() {
  const { organizationId } = useParams();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [uploadMenuOpen, setUploadMenuOpen] = useState(false);
  const [uploadModal, setUploadModal] = useState({ open: false, mode: 'onboard' });
  const [statusTarget, setStatusTarget] = useState(null);
  const [assignModal, setAssignModal] = useState({ mode: null, employee: null });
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

  const { data, loading, error, refresh } = useEmployees(organizationId, query);

  const orgName = data?.organization?.name || 'Organization';
  const employees = data?.employees ?? [];
  const pagination = data?.pagination;

  const updateSearch = (value) => {
    setPage(1);
    setSearch(value);
  };

  const updateStatusFilter = (nextStatus) => {
    setPage(1);
    setStatus(nextStatus);
  };

  const openBulkUpload = (mode) => {
    setUploadMenuOpen(false);
    setUploadModal({ open: true, mode });
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      await corporateService.updateEmployee(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.user?.name || 'Employee'} is now ${nextActive ? 'active' : 'inactive'}.`,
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
      const blob = await corporateService.exportEmployees(organizationId);
      downloadBlob(blob, 'OrganizationEmployees.csv');
      toast.success('Employees CSV downloaded.');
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
      header: 'Employee ID',
      className: 'whitespace-nowrap',
      cell: (emp) => <CopyableText value={emp.id} maxLength={7} label="Employee ID" />,
    },
    {
      key: 'employee',
      header: 'Employee Name',
      className: 'min-w-44 max-w-60',
      cell: (emp) => (
        <div className="min-w-0">
          <p className="truncate font-semibold text-foreground">{emp.user?.name || 'N/A'}</p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {emp.user?.email || 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Phone Number',
      className: 'whitespace-nowrap',
      cell: (emp) =>
        emp.user?.phoneNumber ? (
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <Phone className="size-3.5 shrink-0 text-muted-foreground" />
            {emp.user.phoneNumber}
          </span>
        ) : (
          'N/A'
        ),
    },
    {
      key: 'corporateEmail',
      header: 'Corporate Email ID',
      className: 'min-w-44 max-w-60',
      cell: (emp) =>
        emp.corporateEmail ? (
          <span className="inline-flex min-w-0 items-center gap-1.5 text-foreground">
            <Mail className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{emp.corporateEmail}</span>
            {emp.isCorporateEmailVerified ? (
              <CheckCircle2
                className="size-3.5 shrink-0 text-success"
                aria-label="Verified corporate email"
              />
            ) : null}
          </span>
        ) : (
          'N/A'
        ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (emp) => (
        <Switch
          checked={emp.isActive}
          disabled={busyId === emp.id}
          onCheckedChange={() => setStatusTarget(emp)}
          aria-label={`Set ${emp.user?.name || 'employee'} ${emp.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (emp) => (
        <div className="flex justify-end gap-1">
          <IconButton asChild label="Edit employee" className="size-8">
            <Link to={`/corporate/${organizationId}/employees/${emp.id}/edit`}>
              <Pencil className="size-4" />
            </Link>
          </IconButton>
          <IconButton
            label="Add & update route"
            className="size-8"
            onClick={() => setAssignModal({ mode: 'route', employee: emp })}
          >
            <RouteIcon className="size-4" />
          </IconButton>
          <IconButton
            label="Add & update pass"
            className="size-8"
            onClick={() => setAssignModal({ mode: 'pass', employee: emp })}
          >
            <Ticket className="size-4" />
          </IconButton>
        </div>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title={`${orgName} – Employee List`}
        description="View and manage all employees under this corporate account, including contact details, unique IDs, and pass status."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={ROUTES.corporate}>
                <ArrowLeft />
                Back
              </Link>
            </Button>
            <Button asChild variant="primary">
              <Link to={`/corporate/${organizationId}/employees/new`}>
                <UserPlus />
                Add Employee
              </Link>
            </Button>
            <Popover open={uploadMenuOpen} onOpenChange={setUploadMenuOpen}>
              <PopoverTrigger asChild>
                <Button variant="primary">
                  <Upload />
                  Upload CSV
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openBulkUpload('onboard')}
                  >
                    <Upload />
                    Upload Employees
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openBulkUpload('passes')}
                  >
                    <Upload />
                    Assign Passes
                  </Button>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => openBulkUpload('routes')}
                  >
                    <Upload />
                    Assign Routes
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          </>
        }
      />

      <Card className="overflow-hidden">
        <div className="border-b border-border px-4 py-4 sm:px-6">
          <h2 className="font-display text-base font-semibold text-foreground">
            Employee Management
          </h2>
          <p className="text-xs text-muted-foreground">
            Add new employees, update records, and control access passes to ensure smooth onboarding and operational efficiency.
          </p>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search corporate employee"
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
          data={employees}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Users}
              title="No employees found"
              description="Try a different search or status filter, or add a new employee."
              action={
                <Button asChild>
                  <Link to={`/corporate/${organizationId}/employees/new`}>
                    <UserPlus />
                    Add Employee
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
        icon={Users}
        details={[
          { label: 'Employee', value: statusTarget?.user?.name || 'N/A' },
          { label: 'Corporate Email', value: statusTarget?.corporateEmail || 'N/A' },
        ]}
        title="Update Employee Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the employee status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        loading={Boolean(busyId)}
        onConfirm={handleConfirmStatus}
      />

      {assignModal.mode ? (
        <EmployeeAssignDialog
          key={`${assignModal.mode}-${assignModal.employee?.id}`}
          open
          onOpenChange={(open) => {
            if (!open) setAssignModal({ mode: null, employee: null });
          }}
          mode={assignModal.mode}
          organizationId={organizationId}
          employee={assignModal.employee}
          onSuccess={refresh}
        />
      ) : null}

      {uploadModal.open ? (
        <BulkEmployeeUploadDialog
          key={uploadModal.mode}
          open
          onOpenChange={(open) => setUploadModal((prev) => ({ ...prev, open }))}
          initialMode={uploadModal.mode}
          organizationId={organizationId}
          onSuccess={refresh}
        />
      ) : null}
    </PageContainer>
  );
}
