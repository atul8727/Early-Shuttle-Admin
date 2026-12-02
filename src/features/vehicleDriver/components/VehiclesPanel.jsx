import { format } from 'date-fns';
import { Bus, Download, Eye, Pencil, Plus } from 'lucide-react';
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
import { useVehicles } from '@/hooks/vehicleDriver/useVehicles';
import { ROUTES } from '@/routes/routeConfig';
import { downloadBlob } from '@/lib/format';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy');
};

export function VehiclesPanel() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [exporting, setExporting] = useState(false);
  const [statusTarget, setStatusTarget] = useState(null);
  const deferredSearch = useDeferredValue(search);

  const query = useMemo(
    () => ({
      tab: 'vehicles',
      page,
      limit: VEHICLE_DRIVER_PAGE_SIZE,
      search: deferredSearch.trim() || undefined,
      is_active: status === 'ALL' ? undefined : status,
    }),
    [deferredSearch, page, status],
  );

  const { data, loading, error, refresh } = useVehicles(query);
  const vehicles = data?.vehicles ?? [];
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
      await vehicleDriverService.updateVehicle(statusTarget.id, { is_active: nextActive });
      toast.success(
        `${statusTarget.vehicleNumber || 'Vehicle'} is now ${nextActive ? 'active' : 'inactive'}.`,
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
      const blob = await vehicleDriverService.exportVehicles();
      downloadBlob(blob, 'vehicles.csv');
      toast.success('Vehicles CSV downloaded.');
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
      header: 'Vehicle ID',
      className: 'whitespace-nowrap',
      cell: (vehicle) => <CopyableText value={vehicle.id} maxLength={7} label="Vehicle ID" />,
    },
    {
      key: 'vehicle',
      header: 'Vehicle',
      className: 'min-w-44',
      cell: (vehicle) => (
        <div>
          <p className="font-semibold text-foreground">{vehicle.vehicleNumber || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {vehicle.seatingCapacity !== null ? `${vehicle.seatingCapacity} seats` : 'N/A'}
          </p>
        </div>
      ),
    },
    {
      key: 'owner',
      header: 'Owner',
      className: 'min-w-44',
      cell: (vehicle) => (
        <div>
          <p className="font-medium text-foreground">{vehicle.ownerName || 'N/A'}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{vehicle.phoneNumber || 'N/A'}</p>
        </div>
      ),
    },
    {
      key: 'model',
      header: 'Make / Model',
      className: 'whitespace-nowrap',
      cell: (vehicle) => vehicle.vehicleModel || 'N/A',
    },
    {
      key: 'createdDate',
      header: 'Creation Date',
      className: 'whitespace-nowrap',
      cell: (vehicle) => formatDate(vehicle.createdDate),
    },
    {
      key: 'registrationDate',
      header: 'Activation Date',
      className: 'whitespace-nowrap',
      cell: (vehicle) => formatDate(vehicle.registrationDate),
    },
    {
      key: 'status',
      header: 'Status',
      cell: (vehicle) => (
        <Switch
          checked={vehicle.isActive}
          disabled={busyId === vehicle.id}
          onCheckedChange={() => setStatusTarget(vehicle)}
          aria-label={`Set ${vehicle.vehicleNumber || 'vehicle'} ${vehicle.isActive ? 'inactive' : 'active'}`}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'min-w-42',
      cell: (vehicle) => (
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="secondary">
            <Link to={`/vehicles/${vehicle.id}`}>
              <Eye />
              View
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to={`/vehicles/${vehicle.id}/edit`}>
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
              <Bus className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Fleet Overview
              </h2>
              <p className="text-xs text-muted-foreground">
                Monitor vehicle status, capacity, and registration details.
              </p>
            </div>
          </div>
        </div>

        <TableToolbar
          search={search}
          onSearchChange={updateSearch}
          searchPlaceholder="Search vehicle by number, model or owner"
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
          data={vehicles}
          loading={loading && !data}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Bus}
              title="No vehicles found"
              description="Try a different search or status filter."
              action={
                <Button asChild>
                  <Link to={ROUTES.vehicleCreate}>
                    <Plus />
                    Add Vehicle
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
        icon={Bus}
        details={[
          { label: 'Vehicle', value: statusTarget?.vehicleNumber || 'N/A' },
          { label: 'Owner', value: statusTarget?.ownerName || 'N/A' },
        ]}
        title="Update Vehicle Status to"
        highlightText={nextStatusLabel}
        description="Are you sure you want to change the vehicle status?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        loading={Boolean(busyId)}
        onConfirm={handleConfirmStatus}
      />
    </>
  );
}
