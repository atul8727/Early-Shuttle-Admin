import { CalendarCheck, CreditCard } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import {
  SegmentedTabs,
  SegmentedTabsContent,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { BOOKING_TABS } from '@/config/bookings/bookings.config';
import { BookingsPanel } from '@/features/bookings/components/BookingsPanel';
import { PaymentHistoriesPanel } from '@/features/bookings/components/PaymentHistoriesPanel';

export default function BookingsManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab =
    tabParam === BOOKING_TABS.payments ? BOOKING_TABS.payments : BOOKING_TABS.bookings;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  return (
    <PageContainer>
      <PageHeader
        title="Bookings & Payment History"
        description="View shuttle bookings, trip statuses, passenger logs, and payment transaction histories."
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="space-y-4">
        <SegmentedTabsList className="inline-grid w-full grid-cols-2 sm:w-auto sm:min-w-80">
          <SegmentedTabsTrigger value={BOOKING_TABS.bookings} className="h-9">
            <CalendarCheck />
            Bookings
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={BOOKING_TABS.payments} className="h-9">
            <CreditCard />
            Payment History
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={BOOKING_TABS.bookings}>
          <BookingsPanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={BOOKING_TABS.payments}>
          <PaymentHistoriesPanel />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
