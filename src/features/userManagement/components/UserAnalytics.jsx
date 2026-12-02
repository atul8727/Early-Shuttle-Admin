import { Users, UserCheck, Building2, UserRound } from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatNumber } from '@/lib/format';

export function UserAnalytics({ analytics, loading }) {
  const cards = [
    { label: 'Total users', value: analytics?.total_users, icon: Users, tone: 'primary' },
    { label: 'Active users', value: analytics?.active_users, icon: UserCheck, tone: 'success' },
    { label: 'Corporate users', value: analytics?.total_corporate_users, icon: Building2, tone: 'accent' },
    { label: 'Individual users', value: analytics?.total_individual_users, icon: UserRound, tone: 'info' },
  ];
  return <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{cards.map((card) => <StatCard key={card.label} {...card} value={formatNumber(card.value)} loading={loading} />)}</div>;
}
