import { SidebarItem } from './SidebarItem';
import { cn } from '@/lib/utils';

export function SidebarGroup({ group, collapsed, onNavigate, hideLabel = false }) {
  return (
    <div
      role="group"
      aria-label={group.label}
      className="space-y-1 border-t border-sidebar-border/60 pt-2 first:border-t-0 first:pt-0"
    >
      {!hideLabel && (
        <>
          <p
            className={cn(
              'px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted',
              collapsed && 'sr-only',
            )}
          >
            {group.label}
          </p>
          {collapsed && (
            <div className="mx-3 mb-2 mt-2 h-px bg-sidebar-border" aria-hidden="true" />
          )}
        </>
      )}
      {group.items.map((item) => (
        <SidebarItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </div>
  );
}
