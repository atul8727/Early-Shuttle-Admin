import { UserCheck, Users, UserX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { DistributionBar } from './DistributionBar';
import { HeroStat } from './HeroStat';
import { UserListPanel } from './UserListPanel';

export function UserOverview({ analytics, loading, activeTab }) {
  const { users } = analytics;
  const [listKind, setListKind] = useState(null);
  const [prevTab, setPrevTab] = useState(activeTab);
  const panelRef = useRef(null);

  if (activeTab !== prevTab) {
    setPrevTab(activeTab);
    if (activeTab !== 'user' && listKind !== null) {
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

  return (
    <div className="space-y-4">
      <HeroStat
        label="Total users"
        value={formatNumber(users.total)}
        hint={`+${formatNumber(users.todayRegistered)} registered today`}
        icon={Users}
        tone="primary"
        loading={loading}
      >
        <DistributionBar
          loading={loading}
          segments={[
            { label: 'Corporate', value: users.corporate.total, tone: 'primary' },
            { label: 'Individual', value: users.individual.total, tone: 'accent' },
          ]}
        />
      </HeroStat>

      <div className="grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => toggleKind('active')}
          aria-pressed={listKind === 'active'}
          className="block w-full rounded-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <StatCard
            label="Active users"
            value={formatNumber(users.active)}
            icon={UserCheck}
            tone="success"
            hint="Rode in last 10 days · View list"
            loading={loading}
            className={cn(
              'h-full transition-colors',
              listKind === 'active'
                ? 'border-primary bg-primary-soft/20 ring-2 ring-primary/25'
                : 'hover:border-primary/60',
            )}
          />
        </button>

        <button
          type="button"
          onClick={() => toggleKind('non-active')}
          aria-pressed={listKind === 'non-active'}
          className="block w-full rounded-card text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <StatCard
            label="Non-active users"
            value={formatNumber(users.nonActive)}
            icon={UserX}
            tone="neutral"
            hint="No ride in last 10 days · View list"
            loading={loading}
            className={cn(
              'h-full transition-colors',
              listKind === 'non-active'
                ? 'border-primary bg-primary-soft/20 ring-2 ring-primary/25'
                : 'hover:border-primary/60',
            )}
          />
        </button>
      </div>

      {listKind ? (
        <div ref={panelRef}>
          <UserListPanel kind={listKind} onClose={() => setListKind(null)} />
        </div>
      ) : null}
    </div>
  );
}
