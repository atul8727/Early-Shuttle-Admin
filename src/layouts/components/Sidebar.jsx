import { SidebarContent } from './SidebarContent';
import { cn } from '@/lib/utils';

/** Desktop sidebar (lg and up). Below lg the MobileSidebar drawer is used instead. */
export function Sidebar({ collapsed }) {
  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 border-r border-sidebar-border transition-[width] duration-200 lg:block',
        collapsed ? 'w-[4.5rem]' : 'w-64',
      )}
    >
      <SidebarContent collapsed={collapsed} />
    </aside>
  );
}
