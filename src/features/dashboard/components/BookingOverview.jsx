import { Calendar, CalendarCheck, CalendarClock, CalendarDays, CalendarRange, CalendarX } from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { formatNumber, formatPercent } from '@/lib/format';
import { DistributionBar } from './DistributionBar';
import { HeroStat } from './HeroStat';

export function BookingOverview({ analytics, loading }) {
  const { bookings } = analytics;
  const share = (value) => `${formatPercent(value, bookings.total)} of all bookings`;

  return (
    <div className="space-y-4">
      <HeroStat
        label="Total bookings"
        value={formatNumber(bookings.total)}
        icon={CalendarCheck}
        tone="accent"
        loading={loading}
      >
        <DistributionBar
          loading={loading}
          segments={[
            { label: 'Actual', value: bookings.actual, tone: 'success' },
            { label: 'Cancelled', value: bookings.cancelled, tone: 'destructive' },
            { label: 'Rescheduled', value: bookings.rescheduled, tone: 'info' },
          ]}
        />
      </HeroStat>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Today"
          value={formatNumber(bookings.today)}
          icon={Calendar}
          tone="primary"
          hint={share(bookings.today)}
          loading={loading}
        />
        <StatCard
          label="This week"
          value={formatNumber(bookings.thisWeek)}
          icon={CalendarDays}
          tone="accent"
          hint={share(bookings.thisWeek)}
          loading={loading}
        />
        <StatCard
          label="This month"
          value={formatNumber(bookings.thisMonth)}
          icon={CalendarRange}
          tone="info"
          hint={share(bookings.thisMonth)}
          loading={loading}
        />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Actual bookings"
          value={formatNumber(bookings.actual)}
          icon={CalendarCheck}
          tone="success"
          hint={share(bookings.actual)}
          loading={loading}
        />
        <StatCard
          label="Cancelled bookings"
          value={formatNumber(bookings.cancelled)}
          icon={CalendarX}
          tone="destructive"
          hint={share(bookings.cancelled)}
          loading={loading}
        />
        <StatCard
          label="Rescheduled bookings"
          value={formatNumber(bookings.rescheduled)}
          icon={CalendarClock}
          tone="info"
          hint={share(bookings.rescheduled)}
          loading={loading}
        />
      </div>
    </div>
  );
}
