import { format } from 'date-fns';
import { Download, Eye, Pencil, UserPlus, UserRound } from 'lucide-react';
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
import {
  VEHICLE_DRIVER_PAGE_SIZE,
  VEHICLE_DRIVER_STATUS_OPTIONS,
} from '@/config/vehicleDriver/vehicleDriver.config';
import { useDrivers } from '@/hooks/vehicleDriver/useDrivers';
import { ROUTES } from '@/routes/routeConfig';
import { downloadBlob } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy');
};

export function DriversPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      tab: 'drivers',
      page,
      limit: VEHICLE_DRIVER_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useDrivers(query);
  const drivers = data?.drivers ?? [];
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
      await vehicleDriverService.updateDriver(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.fullName || 'Driver'} is now ${nextActive ? 'active' : 'inactive'}.`,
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
      const blob = await vehicleDriverService.exportDrivers();
      downloadBlob(blob, 'drivers.csv');
      toast.success('Drivers CSV downloaded.');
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
      header: 'Driver ID',
      className: 'whitespace-nowrap',
      cell: (driver) => <CopyableText value={driver.id} maxLength={7} label="Driver ID" />,
    },
    {
      key: 'driver',
      header: 'Driver',
      className: 'min-w-48',
      cell: (driver) => (
        <div>
          <p className="font-semibold text-foreground">{driver.fullName || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{driver.phoneNumber || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'licenseNumber',
      header: 'License No.',
      className: 'whitespace-nowrap font-medium',
      cell: (driver) => driver.licenseNumber || 'N/A',
    },
    {
      key: 'experience',
      header: 'Experience',
      className: 'whitespace-nowrap',
      cell: (driver) => (driver.experience !== null ? `${driver.experience} yrs` : 'N/A'),
    },
    {
      key: 'trips',
      header: 'Trips',
      align: 'right',
      cell: (driver) => driver.totalTrips ?? 0,
    },
    {
      key: 'createdAt',
      header: 'Creation Date',
      className: 'whitespace-nowrap',
      cell: (driver) => formatDate(driver.createdAt),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (driver) => (
        <Switch
          checked={driver.isActive}
          disabled={busyId === driver.id}
          onCheckedChange={() => setStatusTarget(driver)}
          aria-label={`Set ${driver.fullName || 'driver'} ${driver.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-42',
      cell: (driver) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/drivers/${driver.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/drivers/${driver.id}/edit`}>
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
        <div className="border-b border-border px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <UserRound className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Drivers Directory
              </h2>
              <p className="text-xs text-muted-foreground">
                Monitor driver profiles, license records, and trip activity.
              </p>
            </div>
          </div>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search driver by name, phone or license"
          filters={
            <Select value={status} onValueChange={updateStatusFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {VEHICLE_DRIVER_STATUS_OPTIONS.map((option) => (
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
          data={drivers}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={UserRound}
              title="No drivers found"
              description="Try a different search or status filter."
              action={
                <Button asChild>
                  <Link to={ROUTES.driverCreate}>
                    <UserPlus />
                    Add Driver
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
            pageSize={VEHICLE_DRIVER_PAGE_SIZE}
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
        icon={UserRound}
        details={[
          { label: 'Driver', value: statusTarget?.fullName || 'N/A' },
          { label: 'Phone', value: statusTarget?.phoneNumber || 'N/A' },
        ]}
        title="Update Driver Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the driver status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        loading={Boolean(busyId)}
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
