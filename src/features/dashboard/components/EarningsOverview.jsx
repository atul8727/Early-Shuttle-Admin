import {
  BadgePercent,
  Calendar,
  CalendarDays,
  CalendarRange,
  ReceiptText,
  Wallet,
} from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatCurrency, formatPercent } from '@/lib/format';
import { DistributionBar } from './DistributionBar';
import { HeroStat } from './HeroStat';

export function EarningsOverview({ analytics, loading }) {
  const { earnings } = analytics;
  const share = (value) => `${formatPercent(value, earnings.total)} of total earnings`;
  // If the two sources do not add up to the total, show the rest instead of hiding it.
  const other = Math.max(earnings.total - earnings.singleTicket - earnings.pass, 0);

  return (
    <div className="space-y-4">
      <HeroStat
        label="Total earnings"
        value={formatCurrency(earnings.total)}
        icon={Wallet}
        tone="success"
        loading={loading}
      >
        <DistributionBar
          loading={loading}
          format={formatCurrency}
          segments={[
            { label: 'Single ticket', value: earnings.singleTicket, tone: 'accent' },
            { label: 'Pass purchase', value: earnings.pass, tone: 'primary' },
            ...(other > 0 ? [{ label: 'Other', value: other, tone: 'neutral' }] : []),
          ]}
        />
      </HeroStat>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Today"
          value={formatCurrency(earnings.today)}
          icon={Calendar}
          tone="primary"
          loading={loading}
        />
        <StatCard
          label="This week"
          value={formatCurrency(earnings.thisWeek)}
          icon={CalendarDays}
          tone="accent"
          loading={loading}
        />
        <StatCard
          label="This month"
          value={formatCurrency(earnings.thisMonth)}
          icon={CalendarRange}
          tone="info"
          loading={loading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <StatCard
          label="Single ticket purchase"
          value={formatCurrency(earnings.singleTicket)}
          icon={ReceiptText}
          tone="accent"
          hint={share(earnings.singleTicket)}
          loading={loading}
        />
        <StatCard
          label="Pass purchase"
          value={formatCurrency(earnings.pass)}
          icon={BadgePercent}
          tone="primary"
          hint={share(earnings.pass)}
          loading={loading}
        />
      </div>
    </div>
  );
}
