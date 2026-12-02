import { AlarmClock, Ticket, TicketCheck, TicketX } from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatNumber } from '@/lib/format';
import { HeroStat } from './HeroStat';

export function PassOverview({ analytics, loading }) {
  const { passes } = analytics;
  return (
    <div className="space-y-4">
      <HeroStat label="Total passes" value={formatNumber(passes.total)} icon={Ticket} tone="info" loading={loading} />
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Active passes" value={formatNumber(passes.active)} icon={TicketCheck} tone="success" loading={loading} />
        <StatCard label="Expired passes" value={formatNumber(passes.expired)} icon={TicketX} tone="destructive" loading={loading} />
        <StatCard label="Expiring today" value={formatNumber(passes.expiringToday)} icon={AlarmClock} tone="accent" loading={loading} />
      </div>
    </div>
  );
}