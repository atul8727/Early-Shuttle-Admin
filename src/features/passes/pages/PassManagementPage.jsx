import { BadgePercent, Plus, Ticket, TicketCheck } from 'lucide-react';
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
import { PASS_TABS } from '@/config/passes/passes.config';
import { CustomPassesPanel } from '@/features/customPasses/components/CustomPassesPanel';
import { PassesPanel } from '@/features/passes/components/PassesPanel';
import { PurchasedPassesPanel } from '@/features/passes/components/PurchasedPassesPanel';
import { ROUTES } from '@/routes/routeConfig';

export default function PassManagementPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const activeTab = Object.values(PASS_TABS).includes(tabParam) ? tabParam : PASS_TABS.customPass;

  const handleTabChange = (nextTab) => {
    setSearchParams({ tab: nextTab }, { replace: true });
  };

  const isCustomPassTab = activeTab === PASS_TABS.customPass;
  const isPassTab = activeTab === PASS_TABS.pass;
  const showAddAction = isCustomPassTab || isPassTab;

  return (
    <PageContainer>
      <PageHeader
        title="Pass Management"
        description="Manage custom pass templates, shuttle pass plans, and purchased pass records."
        actions={
          showAddAction ? (
            <Button asChild>
              <Link to={isCustomPassTab ? ROUTES.customPassCreate : ROUTES.passCreate}>
                <Plus />
                {isCustomPassTab ? 'Add Custom Pass' : 'Add Pass'}
              </Link>
            </Button>
          ) : null
        }
      />

      <SegmentedTabs value={activeTab} onValueChange={handleTabChange} className="min-w-0 space-y-4">
        <SegmentedTabsList className="grid w-full grid-cols-1 gap-1 sm:inline-grid sm:w-auto sm:min-w-[26rem] sm:grid-cols-3">
          <SegmentedTabsTrigger value={PASS_TABS.customPass} className="h-9">
            <BadgePercent />
            Custom Pass
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={PASS_TABS.pass} className="h-9">
            <Ticket />
            Pass
          </SegmentedTabsTrigger>
          <SegmentedTabsTrigger value={PASS_TABS.purchasedPass} className="h-9">
            <TicketCheck />
            Purchased Pass
          </SegmentedTabsTrigger>
        </SegmentedTabsList>

        <SegmentedTabsContent value={PASS_TABS.customPass} className="min-w-0">
          <CustomPassesPanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={PASS_TABS.pass} className="min-w-0">
          <PassesPanel />
        </SegmentedTabsContent>

        <SegmentedTabsContent value={PASS_TABS.purchasedPass} className="min-w-0">
          <PurchasedPassesPanel />
        </SegmentedTabsContent>
      </SegmentedTabs>
    </PageContainer>
  );
}
