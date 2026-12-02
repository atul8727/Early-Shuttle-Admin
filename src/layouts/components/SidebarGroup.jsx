import { SidebarItem } from './SidebarItem';
import { cn } from '@/lib/utils';

export function SidebarGroup({ group, collapsed, onNavigate, hideLabel = false }) {
  return (
    <div role="group" aria-label={group.label} className="space-y-1">
      {!hideLabel && (
        <>
          <p
            className={cn(
              'px-3 pb-1 pt-4 text-xs font-semibold text-sidebar-muted',
              collapsed && 'sr-only',
            )}
          >
            {group.label}
          </p>
          {collapsed && (
            <div className="mx-3 mb-2 mt-3 h-px bg-sidebar-border" aria-hidden="true" />
          )}
        </>
      )}
      {group.items.map((item) => (
        <SidebarItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </div>
  );
}
