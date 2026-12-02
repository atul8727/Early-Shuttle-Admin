import { Bus, Plus, UserPlus, UserRound } from 'lucide-react';
import { Link, useSearchParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import {
  SegmentedTabs,
  SegmentedTabsContent,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { VEHICLE_DRIVER_TABS } from '@/config/vehicleDriver/vehicleDriver.config';
import { DriversPanel } from '@/features/vehicleDriver/components/DriversPanel';
import { VehiclesPanel } from '@/features/vehicleDriver/components/VehiclesPanel';
import { ROUTES } from '@/routes/routeConfig';

export default function VehicleDriverManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === VEHICLE_DRIVER_TABS.drivers
      ? VEHICLE_DRIVER_TABS.drivers
      : VEHICLE_DRIVER_TABS.vehicles;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Vehicle & Driver Management"
        description="Manage fleet vehicles, drivers, and assignments."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={ROUTES.driverCreate}>
                <UserPlus />
                Add Driver
              </Link>
            </Button>
            <Button asChild>
              <Link to={ROUTES.vehicleCreate}>
                <Plus />
                Add Vehicle
              </Link>
            </Button>
          </>
        }
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <SegmentedTabsList className="inline-grid w-full grid-cols-2 sm:w-auto sm:min-w-72">
          <SegmentedTabsTrigger value={VEHICLE_DRIVER_TABS.vehicles} className="h-9">
            <Bus />
            Vehicles
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={VEHICLE_DRIVER_TABS.drivers} className="h-9">
            <UserRound />
            Drivers
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={VEHICLE_DRIVER_TABS.vehicles}>
          <VehiclesPanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={VEHICLE_DRIVER_TABS.drivers}>
          <DriversPanel />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
