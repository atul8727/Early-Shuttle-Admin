import { CalendarCheck, Ticket, Users, Wallet } from 'lucide-react';

/** Dashboard tabs. `tone` colors the tab's icons and highlights (see StatCard tones). */
export const DASHBOARD_TABS = [
  { id: 'user', label: 'Users', icon: Users, tone: 'primary' },
  { id: 'bookings', label: 'Bookings', icon: CalendarCheck, tone: 'accent' },
  { id: 'earnings', label: 'Earnings', icon: Wallet, tone: 'success' },
  { id: 'pass', label: 'Passes', icon: Ticket, tone: 'info' },
];

export const DEFAULT_TAB = DASHBOARD_TABS[0].id;
export const isDashboardTab = (id) => DASHBOARD_TABS.some((tab) => tab.id === id);