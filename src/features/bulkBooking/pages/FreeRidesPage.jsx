import { FileSpreadsheet, History, UserPlus } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import {
  SegmentedTabs,
  SegmentedTabsContent,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { FREE_RIDE_TABS } from '@/config/bulkBooking/bulkBooking.config';
import { BulkFreeRidePanel } from '@/features/bulkBooking/components/BulkFreeRidePanel';
import { FreeRideHistoryPanel } from '@/features/bulkBooking/components/FreeRideHistoryPanel';
import { ManualFreeRidePanel } from '@/features/bulkBooking/components/ManualFreeRidePanel';

export default function FreeRidesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const userIdParam = searchParams.get('user_id') || '';

  const activeTab =
    tabParam === FREE_RIDE_TABS.bulk
      ? FREE_RIDE_TABS.bulk
      : tabParam === FREE_RIDE_TABS.history
        ? FREE_RIDE_TABS.history
        : FREE_RIDE_TABS.manual;

  const handleTabChange = (nextTab) => {
    const nextParams = { tab: nextTab };
    if (nextTab === FREE_RIDE_TABS.history && userIdParam) {
      nextParams.user_id = userIdParam;
    }
    setSearchParams(nextParams, { replace: true });
  };

  const handleClearUserId = () => {
    setSearchParams({ tab: FREE_RIDE_TABS.history }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Free Rides"
        description="Assign complimentary free rides manually to a registered user or in bulk via CSV/Excel."
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <SegmentedTabsList className="grid w-full grid-cols-1 gap-1 sm:inline-grid sm:w-auto sm:min-w-[28rem] sm:grid-cols-3">
          <SegmentedTabsTrigger value={FREE_RIDE_TABS.manual} className="h-9">
            <UserPlus />
            Manual Assignment
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={FREE_RIDE_TABS.bulk} className="h-9">
            <FileSpreadsheet />
            Bulk Assignment
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={FREE_RIDE_TABS.history} className="h-9">
            <History />
            Free Ride History
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={FREE_RIDE_TABS.manual}>
          <ManualFreeRidePanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={FREE_RIDE_TABS.bulk}>
          <BulkFreeRidePanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={FREE_RIDE_TABS.history}>
          <FreeRideHistoryPanel
            active={activeTab === FREE_RIDE_TABS.history}
            userId={userIdParam}
            onClearUserId={handleClearUserId}
          />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
