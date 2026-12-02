import { format } from 'date-fns';
import { Download, Eye, Pencil, Plus, UserRoundPen, Users } from 'lucide-react';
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
import { USER_PAGE_SIZE, USER_STATUS_OPTIONS } from '@/config/userManagement/userManagement.config';
import { UserAnalytics } from '@/features/userManagement/components/UserAnalytics';
import { useUsers } from '@/hooks/userManagement/useUsers';
import { formatCurrency } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { userManagementService } from '@/services/userManagement/userManagement.service';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy');
};

export default function UserManagementPage() {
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
      limit: USER_PAGE_SIZE,
      search: deferredSearch.trim(),
      account_status: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );
  const { data, loading, error, refresh } = useUsers(query);
  const users = data?.users ?? [];
  const pagination = data?.pagination;

  const updateFilters = (nextStatus) => {
    setPage(1);
    setStatus(nextStatus);
  };
  const updateSearch = (value) => {
    setPage(1);
    setSearch(value);
  };

  const confirmStatusChange = async () => {
    if (!statusTarget) return;
    const next = statusTarget.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setBusyId(statusTarget.id);
    try {
      await userManagementService.update(statusTarget.id, { account_status: next });
      toast.success(`${statusTarget.name || 'User'} is now ${next.toLowerCase()}.`);
      setStatusTarget(null);
      refresh();
    } catch (toggleError) {
      toast.error(getErrorMessage(toggleError));
    } finally {
      setBusyId(null);
    }
  };

  const exportUsers = async () => {
    setExporting(true);
    try {
      const blob = await userManagementService.export();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'users.csv';
      link.click();
      URL.revokeObjectURL(url);
      toast.success('Users CSV downloaded.');
    } catch (exportError) {
      toast.error(getErrorMessage(exportError));
    } finally {
      setExporting(false);
    }
  };

  const nextStatus = statusTarget?.accountStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
  const isActivating = nextStatus === 'ACTIVE';

  const columns = [
    {
      key: 'id',
      header: 'User ID',
      className: 'whitespace-nowrap',
      cell: (user) => <CopyableText value={user.id} maxLength={7} label="User ID" />,
    },
    {
      key: 'user',
      header: 'User',
      className: 'min-w-60',
      cell: (user) => (
        <div>
          <p className="font-semibold">{user.name || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user.email || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{user.phoneNumber || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      className: 'whitespace-nowrap',
      cell: (user) => user.userType || 'N/A',
    },
    {
      key: 'company',
      header: 'Company',
      className: 'min-w-36',
      cell: (user) => user.organizationName || 'N/A',
    },
    {
      key: 'status',
      header: 'Status',
      cell: (user) => (
        <Switch
          checked={user.accountStatus === 'ACTIVE'}
          disabled={busyId === user.id}
          onCheckedChange={() => setStatusTarget(user)}
          aria-label={`Set ${user.name || 'user'} ${user.accountStatus === 'ACTIVE' ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'rides',
      header: 'Rides',
      align: 'right',
      cell: (user) => user.totalRides ?? 0,
    },
    {
      key: 'spent',
      header: 'Spent',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (user) =>
        user.totalSpentFormatted ? `₹${user.totalSpentFormatted}` : formatCurrency(user.totalSpent),
    },
    {
      key: 'created',
      header: 'Creation Date',
      className: 'whitespace-nowrap',
      cell: (user) => formatDate(user.createdAt),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-42',
      cell: (user) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/users/${user.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/users/${user.id}/edit`}>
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
        title="User management"
        description="Search, review and manage rider accounts."
        actions={
          <Button asChild>
            <Link to="/users/new">
              <Plus />
              Add user
            </Link>
          </Button>
        }
      />
      <UserAnalytics analytics={data?.analytics} loading={loading && !data} />
      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search by name, email or phone"
          filters={
            <Select value={status} onValueChange={updateFilters}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {USER_STATUS_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          }
          actions={
            <Button variant="primary" loading={exporting} onClick={exportUsers}>
              <Download />
              Export CSV
            </Button>
          }
        />
        <DataTable
          columns={columns}
          data={users}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Users}
              title="No users found"
              description="Try a different search or status filter."
              action={
                <Button asChild>
                  <Link to="/users/new">
                    <Plus />
                    Add user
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
            pageSize={USER_PAGE_SIZE}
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
        icon={UserRoundPen}
        details={[
          { label: 'User', value: statusTarget?.name || 'N/A' },
          { label: 'User Email', value: statusTarget?.email || 'N/A' },
        ]}
        title="Update User Status to"
        highlightText={nextStatus}
        description="Are you sure you want to change the user status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        loading={Boolean(busyId)}
        onConfirm={confirmStatusChange}
      />
    </PageContainer>
  );
}
