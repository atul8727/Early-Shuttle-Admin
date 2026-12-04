import { FileSpreadsheet, Info, UserPlus } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardContent } from '@/components/ui/Card';
import {
  SegmentedTabs,
  SegmentedTabsContent,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { CREDIT_RIDE_TABS } from '@/config/bulkBooking/bulkBooking.config';
import { BulkCreditRidePanel } from '@/features/bulkBooking/components/BulkCreditRidePanel';
import { ManualCreditRidePanel } from '@/features/bulkBooking/components/ManualCreditRidePanel';

export default function CreditRidesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === CREDIT_RIDE_TABS.bulk ? CREDIT_RIDE_TABS.bulk : CREDIT_RIDE_TABS.manual;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Credit Rides"
        description="Assign credit rides manually to an employee or in bulk via CSV upload."
      />

      <Card className="mb-6 border-info/35 bg-info/10">
        <CardContent className="flex items-start gap-3 py-3.5">
          <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-info/15 text-info">
            <Info className="size-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-foreground">Credit Ride Validity</p>
            <p className="text-xs text-muted-foreground">
              Credit rides are automatically valid for 7 days.
            </p>
          </div>
        </CardContent>
      </Card>

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <SegmentedTabsList className="inline-grid w-full grid-cols-2 sm:w-auto sm:min-w-80">
          <SegmentedTabsTrigger value={CREDIT_RIDE_TABS.manual} className="h-9">
            <UserPlus />
            Manual Assignment
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={CREDIT_RIDE_TABS.bulk} className="h-9">
            <FileSpreadsheet />
            Bulk Assignment
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={CREDIT_RIDE_TABS.manual}>
          <ManualCreditRidePanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={CREDIT_RIDE_TABS.bulk}>
          <BulkCreditRidePanel />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
