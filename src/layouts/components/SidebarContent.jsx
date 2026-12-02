import { Link } from 'react-router';
import { footerNavigation, navigation } from '@/config/navigation/navigation.config';
import { SidebarGroup } from './SidebarGroup';
import { Logo } from '@/components/common/Logo';
import { cn } from '@/lib/utils';

/** Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed = false, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          'flex h-16 shrink-0 items-center border-b border-sidebar-border px-4',
          collapsed && 'justify-center px-0',
        )}
      >
        <Link
          to="/dashboard"
          onClick={onNavigate}
          aria-label="Early Shuttle dashboard"
          className="rounded-md"
        >
          <Logo showWordmark={!collapsed} onDark size="sm" />
        </Link>
      </div>
      <nav aria-label="Main" className="scrollbar-thin flex-1 overflow-y-auto px-3 pb-6">
        {navigation.map((group) => (
          <SidebarGroup
            key={group.id}
            group={group}
            collapsed={collapsed}
            onNavigate={onNavigate}
          />
        ))}
      </nav>
      <div className="shrink-0 border-t border-sidebar-border px-3 py-3">
        {footerNavigation.map((group) => (
          <SidebarGroup
            key={group.id}
            group={group}
            collapsed={collapsed}
            onNavigate={onNavigate}
            hideLabel
          />
        ))}
      </div>
    </div>
  );
}
