import { MapPin, Plus, Route as RouteIcon } from 'lucide-react';
import { useState } from 'react';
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
import { ROUTE_MANAGEMENT_TABS } from '@/config/routeManagement/routeManagement.config';
import { RoutesTab } from '@/features/routeManagement/components/RoutesTab';
import { StopsTab } from '@/features/routeManagement/components/StopsTab';
import { ROUTES } from '@/routes/routeConfig';

export default function RouteManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [createStopOpen, setCreateStopOpen] = useState(false);
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === ROUTE_MANAGEMENT_TABS.stops
      ? ROUTE_MANAGEMENT_TABS.stops
      : ROUTE_MANAGEMENT_TABS.routes;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Route Management"
        description="Manage shuttle routes, reusable stops, schedules, and pricing."
        actions={
          activeTab === ROUTE_MANAGEMENT_TABS.stops ? (
            <Button type="button" onClick={() => setCreateStopOpen(true)}>
              <Plus />
              Create New Stop
            </Button>
          ) : (
            <Button asChild>
              <Link to={ROUTES.routeCreate}>
                <Plus />
                Create Route
              </Link>
            </Button>
          )
        }
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="min-w-0 space-y-4">
        <SegmentedTabsList className="inline-grid w-full grid-cols-2 sm:w-auto sm:min-w-72">
          <SegmentedTabsTrigger value={ROUTE_MANAGEMENT_TABS.routes} className="h-9">
            <RouteIcon />
            Routes
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={ROUTE_MANAGEMENT_TABS.stops} className="h-9">
            <MapPin />
            Stops
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={ROUTE_MANAGEMENT_TABS.routes} className="min-w-0">
          <RoutesTab />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={ROUTE_MANAGEMENT_TABS.stops} className="min-w-0">
          <StopsTab createOpen={createStopOpen} onCreateOpenChange={setCreateStopOpen} />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
