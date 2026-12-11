import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, UserCheck, Users, UserX, X } from 'lucide-react';
import { DataTable } from '@/components/data-display/DataTable';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SearchInput } from '@/components/forms/SearchInput';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useDashboardUsers } from '@/hooks/dashboard/useDashboardUsers';
import { formatNumber } from '@/lib/format';

function formatDashboardDate(value, fallback = '—') {
  if (!value) return fallback;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return fallback;
  return format(parsed, 'dd MMM yyyy');
}

export function UserListPanel({ kind, onClose }) {
  const { users, pagination, page, search, setPage, setSearch, loading, error, refetch } =
    useDashboardUsers(kind);

  const isActiveList = kind === 'active';
  const Icon = isActiveList ? UserCheck : UserX;
  const title = isActiveList ? 'Active users' : 'Non-active users';
  const subtitle = isActiveList
    ? 'Users who completed at least one ride in the last 10 days.'
    : 'Users with no ride in the last 10 days.';

  const currentPage = pagination?.page ?? page;
  const totalPages = pagination?.total_pages ?? 0;
  const totalUsers = pagination?.total ?? 0;

  const columns = [
    {
      key: 'name',
      header: 'Name',
      className: 'min-w-40 font-semibold text-foreground',
      cell: (user) => user.name || '—',
    },
    {
      key: 'phoneNumber',
      header: 'Phone',
      className: 'whitespace-nowrap text-foreground',
      cell: (user) => user.phoneNumber || '—',
    },
    {
      key: 'email',
      header: 'Email',
      className: 'min-w-48 text-muted-foreground',
      cell: (user) => user.email || '—',
    },
    {
      key: 'registeredAt',
      header: 'Registered',
      className: 'whitespace-nowrap text-muted-foreground',
      cell: (user) => formatDashboardDate(user.registeredAt, '—'),
    },
    {
      key: 'lastRideAt',
      header: 'Last ride',
      className: 'whitespace-nowrap text-muted-foreground',
      cell: (user) => (user.lastRideAt ? formatDashboardDate(user.lastRideAt, '—') : 'Never'),
    },
    {
      key: 'totalRides',
      header: 'Total rides',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (user) => formatNumber(user.totalRides),
    },
  ];

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-4 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3">
          <span
            className={
              isActiveList
                ? 'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/12 text-success'
                : 'mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground'
            }
          >
            <Icon className="size-4" aria-hidden="true" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
            <p className="text-xs text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <SearchInput
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onClear={() => setSearch('')}
            placeholder="Search name, phone or email"
            className="w-full sm:w-64"
          />
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            <X />
            Close
          </Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        error={error}
        onRetry={refetch}
        emptyState={
          <EmptyState
            icon={Users}
            title="No users found"
            description={
              search.trim()
                ? 'Try a different name, phone number, or email.'
                : 'No users matched this segment.'
            }
          />
        }
      />

      {!error ? (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-border px-4 py-3 sm:flex-row sm:px-6">
          <p className="text-sm text-muted-foreground">
            {formatNumber(totalUsers)} users · Page {currentPage} of {totalPages}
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
