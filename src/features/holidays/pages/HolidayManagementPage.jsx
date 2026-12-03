import { CalendarOff, Pencil, Plus, RotateCcw } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { HOLIDAY_PAGE_SIZE, HOLIDAY_STATUS_OPTIONS } from '@/config/holidays/holidays.config';
import { HolidayFormDialog } from '@/features/holidays/components/HolidayFormDialog';
import { useHolidays } from '@/hooks/holidays/useHolidays';
import { getErrorMessage } from '@/services/api/apiError';
import { holidaysService } from '@/services/holidays/holidays.service';

export default function HolidayManagementPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [statusTarget, setStatusTarget] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      page,
      limit: HOLIDAY_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useHolidays(query);
  const holidays = data?.holidays ?? [];
  const pagination = data?.pagination;

  const hasFilters = Boolean(search.trim()) || status !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatus('ALL');
  };

  const openAddModal = () => {
    setEditTarget(null);
    setDialogOpen(true);
  };

  const openEditModal = (holiday) => {
    setEditTarget(holiday);
    setDialogOpen(true);
  };

  const handleConfirmStatus = async () => {
    if (!statusTarget) return;
    const isCurrentlyActive = statusTarget.isActive;
    setBusyId(statusTarget.id);
    try {
      if (isCurrentlyActive) {
        await holidaysService.deactivate(statusTarget.id);
        toast.success(`${statusTarget.holidayName || 'Holiday'} is now inactive.`);
      } else {
        await holidaysService.update(statusTarget.id, {
          holiday_date: statusTarget.holidayDate,
          holiday_name: statusTarget.holidayName,
          is_active: true,
        });
        toast.success(`${statusTarget.holidayName || 'Holiday'} is now active.`);
      }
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
      key: 'holidayName',
      header: 'Holiday Name',
      className: 'min-w-48 font-semibold text-foreground',
      cell: (holiday) => holiday.holidayName || 'N/A',
    },
    {
      key: 'holidayDate',
      header: 'Date',
      className: 'whitespace-nowrap text-foreground',
      cell: (holiday) => holiday.holidayDateLabel || 'N/A',
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (holiday) => (
        <Switch
          checked={holiday.isActive}
          disabled={busyId === holiday.id}
          onCheckedChange={() => setStatusTarget(holiday)}
          aria-label={`Set ${holiday.holidayName || 'holiday'} ${holiday.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (holiday) => (
        <Button size="sm" onClick={() => openEditModal(holiday)}>
          <Pencil />
          Edit
        </Button>
      ),
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Holiday Management"
        description="Manage holidays shown across the platform."
        actions={
          <Button onClick={openAddModal}>
            <Plus />
            Add Holiday
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={(val) => {
            setPage(1);
            setSearch(val);
          }}
          searchPlaceholder="Search holiday name..."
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
                  {HOLIDAY_STATUS_OPTIONS.map((option) => (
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
          data={holidays}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={CalendarOff}
              title="No holidays found"
              description="Try adjusting your search or status filter, or add a new holiday."
              action={
                <Button onClick={openAddModal}>
                  <Plus />
                  Add Holiday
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
            pageSize={HOLIDAY_PAGE_SIZE}
            onPageChange={setPage}
          />
        )}
      </Card>

      <HolidayFormDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditTarget(null);
        }}
        holiday={editTarget}
        onSaved={refresh}
      />

      <ConfirmAlertDialog
        open={Boolean(statusTarget)}
        onOpenChange={(open) => {
          if (!open) setStatusTarget(null);
        }}
        tone={isActivating ? 'primary' : 'destructive'}
        icon={CalendarOff}
        loading={Boolean(statusTarget && busyId === statusTarget.id)}
        details={[
          { label: 'Holiday Name', value: statusTarget?.holidayName || 'N/A' },
          { label: 'Date', value: statusTarget?.holidayDateLabel || 'N/A' },
        ]}
        title="Update Holiday Status to"
        highlightText={nextStatusLabel}
        description={
          isActivating
            ? 'Are you sure you want to reactivate this holiday?'
            : 'Are you sure you want to deactivate this holiday?'
        }
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatus}
      />
    </PageContainer>
  );
}
