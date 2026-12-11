import { format } from 'date-fns';
import { RefreshCw } from 'lucide-react';
import { useSearchParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/feedback/Alert';
import { ErrorState } from '@/components/feedback/ErrorState';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  SegmentedTabs,
  SegmentedTabsContent,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { AdminWelcomeCard } from '@/features/dashboard/components/AdminWelcomeCard';
import { BookingOverview } from '@/features/dashboard/components/BookingOverview';
import { EarningsOverview } from '@/features/dashboard/components/EarningsOverview';
import { PassOverview } from '@/features/dashboard/components/PassOverview';
import { UserOverview } from '@/features/dashboard/components/UserOverview';
import { DASHBOARD_TABS, DEFAULT_TAB, isDashboardTab } from '@/config/dashboard/dashboardTabs';
import { useDashboardAnalytics } from '@/hooks/dashboard/useDashboardAnalytics';
import { EMPTY_ANALYTICS } from '@/services/dashboard/dashboard.mapper';
import { cn } from '@/lib/utils';

const PANELS = {
  user: UserOverview,
  bookings: BookingOverview,
  earnings: EarningsOverview,
  pass: PassOverview,
};

export default function DashboardPage() {
  // The active tab lives in the URL (?tab=bookings), so refresh and shared links keep it.
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = searchParams.get('tab');
  const tab = isDashboardTab(requested) ? requested : DEFAULT_TAB;
  const changeTab = (next) => setSearchParams({ tab: next }, { replace: true });

  const { data, loading, error, updatedAt, refresh } = useDashboardAnalytics();
  const analytics = data ?? EMPTY_ANALYTICS;
  const showSkeleton = loading && !data;

  return (
    <PageContainer>
      <PageHeader
        title="Dashboard"
        description="Users, bookings, earnings and passes at a glance."
        actions={
          <>
            {updatedAt && (
              <span className="hidden text-sm text-muted-foreground sm:inline">
                Updated {format(updatedAt, 'h:mm a')}
              </span>
            )}
            <Button variant="outline" onClick={refresh} disabled={loading}>
              <RefreshCw className={cn(loading && 'animate-spin')} />
              Refresh
            </Button>
          </>
        }
      />

      <AdminWelcomeCard />

      <SegmentedTabs value={tab} onValueChange={changeTab} className="space-y-4">
        <SegmentedTabsList className="grid-cols-2 lg:grid-cols-4">
          {DASHBOARD_TABS.map(({ id, label, icon: Icon }) => (
            <SegmentedTabsTrigger key={id} value={id}>
              <Icon aria-hidden="true" />
              {label}
            </SegmentedTabsTrigger>
          ))}
        </SegmentedTabsList>

        {error && !data ? (
          <Card>
            <ErrorState title="Could not load the dashboard" message={error} onRetry={refresh} />
          </Card>
        ) : (
          <>
            {error && (
              <Alert variant="destructive" title="Could not refresh">
                {error} Showing the last loaded numbers.
              </Alert>
            )}
            {DASHBOARD_TABS.map(({ id }) => {
              const Panel = PANELS[id];
              return (
                <SegmentedTabsContent key={id} value={id}>
                  <Panel analytics={analytics} loading={showSkeleton} activeTab={tab} />
                </SegmentedTabsContent>
              );
            })}
          </>
        )}
      </SegmentedTabs>
    </PageContainer>
  );
}