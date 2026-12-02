import { Menu, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLocation } from 'react-router';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { IconButton } from '@/components/ui/IconButton';
import { findNavItem } from '@/config/navigation/navigation.config';
import { UserProfileMenu } from './UserProfileMenu';

function useBreadcrumbItems() {
  const { pathname } = useLocation();
  const current = findNavItem(pathname);
  if (!current) return [];
  const items = [{ label: 'Home', to: '/dashboard' }];
  if (current.parent) items.push({ label: current.parent.label });
  items.push({ label: current.label });
  return items;
}

export function Navbar({ collapsed, onToggleCollapsed, onOpenMobile }) {
  const breadcrumbs = useBreadcrumbItems();
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-2 border-b border-border bg-card px-4 sm:px-6">
      <IconButton
        label="Open navigation"
        onClick={onOpenMobile}
        className="lg:hidden"
        tooltip={false}
      >
        <Menu className="size-5" />
      </IconButton>
      <IconButton
        label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        onClick={onToggleCollapsed}
        className="hidden lg:inline-flex"
      >
        {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
      </IconButton>

      <Breadcrumbs items={breadcrumbs} className="ml-1 flex-1" />

      <ThemeToggle />
      <UserProfileMenu />
    </header>
  );
}
