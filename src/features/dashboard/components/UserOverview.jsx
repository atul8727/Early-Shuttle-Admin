import { Briefcase, UserCheck, UserRound, Users, UserX } from 'lucide-react';
import { formatNumber, formatPercent } from '@/lib/format';
import { DistributionBar } from './DistributionBar';
import { GroupCard } from './GroupCard';
import { HeroStat } from './HeroStat';

function groupItems(group, scope) {
  return [
    {
      label: 'Active users',
      value: formatNumber(group.active),
      icon: UserCheck,
      tone: 'success',
      hint: `${formatPercent(group.active, group.total)} of ${scope}`,
    },
    {
      label: 'Non-active users',
      value: formatNumber(group.inactive),
      icon: UserX,
      tone: 'neutral',
      hint: `${formatPercent(group.inactive, group.total)} of ${scope}`,
    },
  ];
}

export function UserOverview({ analytics, loading }) {
  const { users } = analytics;
  return (
    <div className="space-y-4">
      <HeroStat label="Total users" value={formatNumber(users.total)} icon={Users} tone="primary" loading={loading}>
        <DistributionBar
          loading={loading}
          segments={[
            { label: 'Corporate', value: users.corporate.total, tone: 'primary' },
            { label: 'Individual', value: users.individual.total, tone: 'accent' },
          ]}
        />
      </HeroStat>
      <div className="grid gap-4 lg:grid-cols-2">
        <GroupCard
          title="Corporate users"
          value={formatNumber(users.corporate.total)}
          icon={Briefcase}
          tone="primary"
          loading={loading}
          items={groupItems(users.corporate, 'corporate')}
        />
        <GroupCard
          title="Individual users"
          value={formatNumber(users.individual.total)}
          icon={UserRound}
          tone="accent"
          loading={loading}
          items={groupItems(users.individual, 'individual')}
        />
      </div>
    </div>
  );
}