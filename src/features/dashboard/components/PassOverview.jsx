import {
  AlarmClock,
  Ban,
  CalendarClock,
  Layers,
  SlidersHorizontal,
  Ticket,
  TicketCheck,
  TicketX,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { DataTable } from '@/components/data-display/DataTable';
import { StatCard } from '@/components/data-display/StatCard';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SearchInput } from '@/components/forms/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import {
  SegmentedTabs,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { formatNumber, formatPercent } from '@/lib/format';
import { DistributionBar } from './DistributionBar';
import { HeroStat } from './HeroStat';

const PURCHASED_SCOPE_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'normal', label: 'Normal' },
  { id: 'custom', label: 'Custom' },
];

const CATEGORY_TABS = [
  { id: 'passes', label: 'Standard Passes' },
  { id: 'customPasses', label: 'Custom Passes' },
];

export function PassOverview({ analytics, loading }) {
  const { passes } = analytics;
  const { catalog, purchased, categoryWise } = passes;

  const [purchasedScope, setPurchasedScope] = useState('all');
  const [categoryTab, setCategoryTab] = useState('passes');
  const [categorySearch, setCategorySearch] = useState('');

  const scopedPurchased = purchased[purchasedScope] ?? purchased.all;
  const totalPlans = catalog.passes.total + catalog.customPasses.total;
  const activePlans = catalog.passes.active + catalog.customPasses.active;

  const purchasedOther = Math.max(
    scopedPurchased.total -
      scopedPurchased.active -
      scopedPurchased.expired -
      scopedPurchased.disabled,
    0,
  );

  const rawCategoryRows =
    categoryTab === 'customPasses' ? categoryWise.customPasses : categoryWise.passes;

  const filteredCategories = useMemo(() => {
    const term = categorySearch.trim().toLowerCase();
    if (!term) return rawCategoryRows;
    return rawCategoryRows.filter((item) => item.category.toLowerCase().includes(term));
  }, [categorySearch, rawCategoryRows]);

  const totalCategoryPurchases = useMemo(
    () => rawCategoryRows.reduce((sum, item) => sum + item.totalPurchases, 0),
    [rawCategoryRows],
  );

  const categoryColumns = [
    {
      key: 'category',
      header: 'Category',
      className: 'min-w-48 font-semibold text-foreground',
      cell: (item) => item.category,
    },
    {
      key: 'totalPurchases',
      header: 'Total Purchases',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => formatNumber(item.totalPurchases),
    },
    {
      key: 'totalUsers',
      header: 'Total Users',
      align: 'right',
      className: 'whitespace-nowrap text-foreground',
      cell: (item) => formatNumber(item.totalUsers),
    },
    {
      key: 'share',
      header: 'Share',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={item.totalPurchases > 0 ? 'primary' : 'neutral'}>
          {formatPercent(item.totalPurchases, totalCategoryPurchases)}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <HeroStat
        label="Purchased passes"
        value={formatNumber(scopedPurchased.total)}
        hint={`${formatNumber(totalPlans)} pass plans · ${formatNumber(activePlans)} active`}
        icon={Ticket}
        tone="info"
        loading={loading}
        aside={
          <SegmentedTabs value={purchasedScope} onValueChange={setPurchasedScope}>
            <SegmentedTabsList className="grid-cols-3">
              {PURCHASED_SCOPE_OPTIONS.map((option) => (
                <SegmentedTabsTrigger key={option.id} value={option.id} className="px-3 text-xs">
                  {option.label}
                </SegmentedTabsTrigger>
              ))}
            </SegmentedTabsList>
          </SegmentedTabs>
        }
      >
        <DistributionBar
          loading={loading}
          segments={[
            { label: 'Active', value: scopedPurchased.active, tone: 'success' },
            { label: 'Expired', value: scopedPurchased.expired, tone: 'destructive' },
            { label: 'Disabled', value: scopedPurchased.disabled, tone: 'neutral' },
            ...(purchasedOther > 0
              ? [{ label: 'Other', value: purchasedOther, tone: 'info' }]
              : []),
          ]}
        />
      </HeroStat>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Active passes"
          value={formatNumber(scopedPurchased.active)}
          icon={TicketCheck}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="Expired passes"
          value={formatNumber(scopedPurchased.expired)}
          icon={TicketX}
          tone="destructive"
          loading={loading}
        />
        <StatCard
          label="Expired today"
          value={formatNumber(scopedPurchased.expiredToday)}
          icon={AlarmClock}
          tone="accent"
          loading={loading}
        />
        <StatCard
          label="Expired this week"
          value={formatNumber(scopedPurchased.expiredThisWeek)}
          icon={CalendarClock}
          tone="info"
          loading={loading}
        />
        <StatCard
          label="Disabled passes"
          value={formatNumber(scopedPurchased.disabled)}
          icon={Ban}
          tone="neutral"
          loading={loading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          label="Standard pass plans"
          value={formatNumber(catalog.passes.total)}
          icon={Ticket}
          tone="primary"
          hint={`${formatNumber(catalog.passes.active)} active · ${formatNumber(purchased.normal.total)} purchased`}
          loading={loading}
        />
        <StatCard
          label="Custom pass plans"
          value={formatNumber(catalog.customPasses.total)}
          icon={SlidersHorizontal}
          tone="accent"
          hint={`${formatNumber(catalog.customPasses.active)} active · ${formatNumber(purchased.custom.total)} purchased`}
          loading={loading}
        />
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Layers className="size-4" aria-hidden="true" />
            </span>
            <div>
              <h3 className="font-display text-base font-semibold text-foreground">
                Category-wise Pass Purchases
              </h3>
              <p className="text-xs text-muted-foreground">
                Purchases and unique riders across standard and custom pass categories.
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <SearchInput
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
              onClear={() => setCategorySearch('')}
              placeholder="Search category"
              className="w-full sm:w-52"
            />
            <SegmentedTabs value={categoryTab} onValueChange={setCategoryTab}>
              <SegmentedTabsList className="grid-cols-2">
                {CATEGORY_TABS.map((tab) => {
                  const count =
                    tab.id === 'customPasses'
                      ? categoryWise.customPasses.length
                      : categoryWise.passes.length;
                  return (
                    <SegmentedTabsTrigger key={tab.id} value={tab.id} className="px-3 text-xs">
                      {tab.label} ({count})
                    </SegmentedTabsTrigger>
                  );
                })}
              </SegmentedTabsList>
            </SegmentedTabs>
          </div>
        </div>

        <div className="scrollbar-thin max-h-96 overflow-y-auto">
          <DataTable
            columns={categoryColumns}
            data={filteredCategories}
            loading={loading}
            emptyState={
              <EmptyState
                icon={Ticket}
                title="No pass categories found"
                description={
                  categorySearch.trim()
                    ? 'Try a different category name.'
                    : 'No category breakdown available yet.'
                }
              />
            }
          />
        </div>
      </Card>
    </div>
  );
}
