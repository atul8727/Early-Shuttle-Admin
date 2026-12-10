import { useSelector } from 'react-redux';
import { canAccessNavItem } from '@/config/navigation/navigation.config';
import { SidebarItem } from './SidebarItem';
import { cn } from '@/lib/utils';
import {
  selectIsAuthenticated,
  selectIsSuperAdmin,
  selectPermissions,
} from '@/store/auth/authSelectors';

export function SidebarGroup({ group, collapsed, onNavigate, hideLabel = false }) {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const permissions = useSelector(selectPermissions);

  if (!isAuthenticated) return null;

  const access = { isSuperAdmin, permissions };
  const visibleItems = group.items.filter((item) =>
    item.children
      ? item.children.some((child) => canAccessNavItem(child, access))
      : canAccessNavItem(item, access),
  );

  if (visibleItems.length === 0) return null;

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
      {visibleItems.map((item) => (
        <SidebarItem key={item.id} item={item} collapsed={collapsed} onNavigate={onNavigate} />
      ))}
    </div>
  );
}
