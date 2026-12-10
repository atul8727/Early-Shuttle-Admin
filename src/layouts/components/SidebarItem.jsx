import { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useSelector } from 'react-redux';
import { NavLink, useLocation } from 'react-router';
import { findNavItem } from '@/config/navigation/navigation.config';
import { Tooltip } from '@/components/ui/Tooltip';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { cn } from '@/lib/utils';
import { selectIsSuperAdmin, selectPermissions } from '@/store/auth/authSelectors';

const base =
  'group relative flex h-10 w-full items-center gap-3 rounded-control border border-transparent px-3 text-sm font-medium text-sidebar-foreground transition-colors hover:border-sidebar-border hover:bg-sidebar-hover';
const active =
  'border-sidebar-active bg-sidebar-active font-semibold text-sidebar-active-foreground hover:border-sidebar-active hover:bg-sidebar-active';

function ItemLink({ item, collapsed, onNavigate, nested = false }) {
  const Icon = item.icon;
  const { pathname } = useLocation();
  const isSuperAdmin = useSelector(selectIsSuperAdmin);
  const permissions = useSelector(selectPermissions);
  const activeNavItem = useMemo(
    () => findNavItem(pathname, { isSuperAdmin, permissions }),
    [pathname, isSuperAdmin, permissions],
  );
  // className must be a plain string here: Radix Tooltip's Slot cannot merge NavLink's function form.
  const isActive = pathname === item.path || activeNavItem?.id === item.id;
  const link = (
    <NavLink
      to={item.path}
      onClick={onNavigate}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        base,
        nested && 'h-9 pl-10 text-[0.8125rem]',
        collapsed && 'justify-center px-0',
        isActive && active,
      )}
    >
      {!nested && <Icon className="size-[18px] shrink-0" aria-hidden="true" />}
      <span className={cn('truncate', collapsed && 'sr-only')}>{item.label}</span>
    </NavLink>
  );
  return collapsed ? (
    <Tooltip content={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

/** One sidebar entry: a link, or an expandable group when the item has `children`. */
export function SidebarItem({ item, collapsed, onNavigate }) {
  const { pathname } = useLocation();
  const Icon = item.icon;
  const hasActiveChild = item.children?.some((child) => child.path === pathname);
  const [open, setOpen] = useState(hasActiveChild ?? false);

  if (!item.children) return <ItemLink item={item} collapsed={collapsed} onNavigate={onNavigate} />;

  // Collapsed rail: children open in a flyout menu next to the icon.
  if (collapsed) {
    return (
      <DropdownMenu>
        <Tooltip content={item.label} side="right">
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={item.label}
              className={cn(base, 'justify-center px-0', hasActiveChild && active)}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
        </Tooltip>
        <DropdownMenuContent side="right" align="start" sideOffset={12}>
          <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
          {item.children.map((child) => (
            <DropdownMenuItem key={child.id} asChild>
              <NavLink to={child.path} onClick={onNavigate}>
                <child.icon aria-hidden="true" />
                {child.label}
              </NavLink>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  const panelId = `submenu-${item.id}`;
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className={cn(base, hasActiveChild && !open && 'text-sidebar-active')}
      >
        <Icon className="size-[18px] shrink-0" aria-hidden="true" />
        <span className="flex-1 truncate text-left">{item.label}</span>
        <ChevronDown
          className={cn(
            'size-4 shrink-0 text-sidebar-muted transition-transform',
            open && 'rotate-180',
          )}
          aria-hidden="true"
        />
      </button>
      <div
        id={panelId}
        className={cn(
          'grid transition-[grid-template-rows] duration-200',
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
        )}
      >
        <div className="overflow-hidden">
          <div className="space-y-0.5 pt-0.5" inert={!open}>
            {item.children.map((child) => (
              <ItemLink
                key={child.id}
                item={child}
                collapsed={false}
                onNavigate={onNavigate}
                nested
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
