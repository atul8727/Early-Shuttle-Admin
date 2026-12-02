import { Building2, CheckCircle2, XCircle } from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatNumber } from '@/lib/format';

export function OrganizationAnalytics({ analytics, loading }) {
  const cards = [
    {
      label: 'Total organizations',
      value: analytics?.total_organizations,
      icon: Building2,
      tone: 'primary',
    },
    {
      label: 'Active organizations',
      value: analytics?.active_organizations,
      icon: CheckCircle2,
      tone: 'success',
    },
    {
      label: 'Inactive organizations',
      value: analytics?.inactive_organizations,
      icon: XCircle,
      tone: 'neutral',
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {cards.map((card) => (
        <StatCard
          key={card.label}
          {...card}
          value={formatNumber(card.value)}
          loading={loading}
        />
      ))}
    </div>
  );
}
