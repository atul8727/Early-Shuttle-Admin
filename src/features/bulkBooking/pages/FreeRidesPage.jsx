import { FileSpreadsheet, UserPlus } from 'lucide-react';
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
import { ManualFreeRidePanel } from '@/features/bulkBooking/components/ManualFreeRidePanel';

export default function FreeRidesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = tabParam === FREE_RIDE_TABS.bulk ? FREE_RIDE_TABS.bulk : FREE_RIDE_TABS.manual;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Free Rides"
        description="Assign complimentary free rides manually to a registered user or in bulk via CSV/Excel."
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <SegmentedTabsList className="inline-grid w-full grid-cols-2 sm:w-auto sm:min-w-80">
          <SegmentedTabsTrigger value={FREE_RIDE_TABS.manual} className="h-9">
            <UserPlus />
            Manual Assignment
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={FREE_RIDE_TABS.bulk} className="h-9">
            <FileSpreadsheet />
            Bulk Assignment
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={FREE_RIDE_TABS.manual}>
          <ManualFreeRidePanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={FREE_RIDE_TABS.bulk}>
          <BulkFreeRidePanel />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
