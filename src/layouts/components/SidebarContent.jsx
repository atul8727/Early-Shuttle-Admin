import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router';
import { Logo } from '@/components/common/Logo';
import { Skeleton } from '@/components/feedback/Skeleton';
import {
  filterNavigationGroups,
  footerNavigation,
  navigation,
} from '@/config/navigation/navigation.config';
import { cn } from '@/lib/utils';
import {
  selectAuthStatus,
  selectIsSuperAdmin,
  selectPermissions,
} from '@/store/auth/authSelectors';
import { SidebarGroup } from './SidebarGroup';

/** Shared by the desktop sidebar and the mobile drawer. */
export function SidebarContent({ collapsed = false, onNavigate }) {
  const authStatus = useSelector(selectAuthStatus);
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const permissions = useSelector(selectPermissions);

  const visibleNavigation = useMemo(() => {
    if (authStatus !== 'authenticated') return [];
    return filterNavigationGroups(navigation, { isSuperAdmin, permissions });
  }, [authStatus, isSuperAdmin, permissions]);

  const visibleFooterNavigation = useMemo(() => {
    if (authStatus !== 'authenticated') return [];
    return filterNavigationGroups(footerNavigation, { isSuperAdmin, permissions });
  }, [authStatus, isSuperAdmin, permissions]);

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
        {authStatus === 'checking' ? (
          <div className="space-y-2 py-3" aria-label="Loading navigation">
            {Array.from({ length: 6 }, (_, index) => (
              <Skeleton key={index} className="h-9 w-full rounded-control bg-sidebar-border/40" />
            ))}
          </div>
        ) : (
          visibleNavigation.map((group) => (
            <SidebarGroup
              key={group.id}
              group={group}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))
        )}
      </nav>
      {visibleFooterNavigation.length > 0 && (
        <div className="shrink-0 border-t border-sidebar-border px-3 py-3">
          {visibleFooterNavigation.map((group) => (
            <SidebarGroup
              key={group.id}
              group={group}
              collapsed={collapsed}
              onNavigate={onNavigate}
              hideLabel
            />
          ))}
        </div>
      )}
    </div>
  );
}
