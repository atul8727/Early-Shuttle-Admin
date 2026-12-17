import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlarmClock,
  Ban,
  CalendarClock,
  Layers,
  Ticket,
  TicketCheck,
  TicketX,
} from 'lucide-react';
import { DataTable } from '@/components/data-display/DataTable';
import { StatCard } from '@/components/data-display/StatCard';
import { TONE_TILE } from '@/components/data-display/tones';
import { EmptyState } from '@/components/feedback/EmptyState';
import { SearchInput } from '@/components/forms/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { DistributionBar } from './DistributionBar';
import { HeroStat } from './HeroStat';
import { PassListPanel } from './PassListPanel';

export function PassOverview({ analytics, loading, activeTab }) {
  const { passes } = analytics;
  const { catalog, purchased, categoryWise } = passes;
  const allPurchased = purchased.all;

  const [categorySearch, setCategorySearch] = useState('');
  const [listKind, setListKind] = useState(null);
  const [prevTab, setPrevTab] = useState(activeTab);
  const panelRef = useRef(null);

  if (activeTab !== prevTab) {
    setPrevTab(activeTab);
    if (activeTab !== 'pass' && listKind !== null) {
      setListKind(null);
    }
  }

  useEffect(() => {
    if (!listKind) return;
    panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [listKind]);

  const toggleKind = (kind) => {
    setListKind((current) => (current === kind ? null : kind));
  };

  const totalPlans = catalog.passes.total + catalog.customPasses.total;
  const activePlans = catalog.passes.active + catalog.customPasses.active;

  const purchasedOther = Math.max(
    allPurchased.total - allPurchased.active - allPurchased.expired - allPurchased.disabled,
    0,
  );

  const activeCategoryRows = categoryWise.passes;

  const filteredCategories = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    if (!q) return activeCategoryRows;
    return activeCategoryRows.filter((row) => row.category.toLowerCase().includes(q));
  }, [activeCategoryRows, categorySearch]);

  const totalCategoryPurchases = useMemo(
    () => activeCategoryRows.reduce((sum, row) => sum + (row.totalPurchases || 0), 0),
    [activeCategoryRows],
  );

  const categoryColumns = useMemo(
    () => [
      {
        key: 'category',
        header: 'Category',
        cell: (row) => <span className="font-semibold text-foreground">{row.category}</span>,
      },
      {
        key: 'totalPurchases',
        header: 'Total Purchases',
        align: 'right',
        cell: (row) => (
          <span className="font-semibold tabular-nums text-foreground">
            {formatNumber(row.totalPurchases)}
          </span>
        ),
      },
      {
        key: 'totalUsers',
        header: 'Total Users',
        align: 'right',
        cell: (row) => <span className="tabular-nums">{formatNumber(row.totalUsers)}</span>,
      },
      {
        key: 'share',
        header: 'Share',
        align: 'right',
        cell: (row) => (
          <Badge variant="primary" className="tabular-nums">
            {formatPercent(row.totalPurchases, totalCategoryPurchases)}
          </Badge>
        ),
      },
    ],
    [totalCategoryPurchases],
  );

  return (
    <div className="space-y-4">
      <HeroStat
        label="Purchased passes"
        value={formatNumber(allPurchased.total)}
        hint={`${formatNumber(totalPlans)} pass plans · ${formatNumber(activePlans)} active`}
        icon={Ticket}
        tone="info"
        loading={loading}
      >
        <DistributionBar
          loading={loading}
          segments={[
            { label: 'Active', value: allPurchased.active, tone: 'success' },
            { label: 'Expired', value: allPurchased.expired, tone: 'destructive' },
            { label: 'Disabled', value: allPurchased.disabled, tone: 'neutral' },
            ...(purchasedOther > 0
              ? [{ label: 'Other', value: purchasedOther, tone: 'info' }]
              : []),
          ]}
        />
      </HeroStat>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          label="Active passes"
          value={formatNumber(allPurchased.active)}
          icon={TicketCheck}
          tone="success"
          loading={loading}
        />
        <StatCard
          label="Expired passes"
          value={formatNumber(allPurchased.expired)}
          icon={TicketX}
          tone="destructive"
          loading={loading}
        />
        <button
          type="button"
          onClick={() => toggleKind('expiring-today')}
          aria-pressed={listKind === 'expiring-today'}
          className="block w-full rounded-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <StatCard
            label="Expiring today"
            value={formatNumber(allPurchased.expiredToday)}
            icon={AlarmClock}
            tone="accent"
            hint="View list"
            loading={loading}
            className={cn(
              'h-full transition-colors',
              listKind === 'expiring-today'
                ? 'border-primary bg-primary-soft/20 ring-2 ring-primary/25'
                : 'hover:border-primary/60',
            )}
          />
        </button>
        <button
          type="button"
          onClick={() => toggleKind('expiring-this-week')}
          aria-pressed={listKind === 'expiring-this-week'}
          className="block w-full rounded-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <StatCard
            label="Expiring this week"
            value={formatNumber(allPurchased.expiredThisWeek)}
            icon={CalendarClock}
            tone="info"
            hint="View list"
            loading={loading}
            className={cn(
              'h-full transition-colors',
              listKind === 'expiring-this-week'
                ? 'border-primary bg-primary-soft/20 ring-2 ring-primary/25'
                : 'hover:border-primary/60',
            )}
          />
        </button>
        <StatCard
          label="Disabled passes"
          value={formatNumber(allPurchased.disabled)}
          icon={Ban}
          tone="neutral"
          loading={loading}
        />
      </div>

      {listKind ? (
        <div ref={panelRef}>
          <PassListPanel kind={listKind} onClose={() => setListKind(null)} />
        </div>
      ) : null}

      <Card className="overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-control border',
                TONE_TILE.primary,
              )}
            >
              <Layers className="size-5" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-base font-semibold">Category-wise Pass Purchases</h3>
              <p className="text-xs text-muted-foreground">
                Purchases and unique riders across standard and custom pass categories.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <SearchInput
              value={categorySearch}
              onChange={(event) => setCategorySearch(event.target.value)}
              onClear={() => setCategorySearch('')}
              placeholder="Search category"
              className="w-full sm:w-52"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto">
          <DataTable
            columns={categoryColumns}
            data={filteredCategories}
            rowKey="id"
            loading={loading}
            emptyState={
              <EmptyState
                icon={Layers}
                title={categorySearch ? 'No matching categories' : 'No category purchases yet'}
                description={
                  categorySearch
                    ? 'Try a different search keyword.'
                    : 'No pass purchases found in this category group.'
                }
              />
            }
          />
        </div>
      </Card>
    </div>
  );
}
