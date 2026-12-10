import {
  Bell,
  Building2,
  Bus,
  CalendarCheck,
  CalendarClock,
  CalendarOff,
  CalendarPlus,
  Coins,
  GalleryHorizontal,
  Gift,
  LayoutDashboard,
  MapPinned,
  Route,
  ShieldCheck,
  Ticket,
  Users,
} from 'lucide-react';
import { PERMISSIONS } from '@/config/permissions/permissions.config';

/**
 * Single source of truth for navigation and breadcrumbs.
 * item: { id, label, path, icon, description }
 * group item with `children` renders as an expandable menu and has no path of its own.
 */
export const navigation = [
  {
    id: 'overview',
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }],
  },

  {
    id: 'accounts',
    label: 'Users & Corporate',
    items: [
      {
        id: 'users',
        label: 'User Management',
        path: '/users',
        icon: Users,
        description: 'Riders and their accounts.',
      },
      {
        id: 'corporate',
        label: 'Corporate',
        path: '/corporate',
        icon: Building2,
        description: 'Corporate offices and their employees.',
      },
    ],
  },

  {
    id: 'operations',
    label: 'Fleet & Operations',
    items: [
      {
        id: 'routes',
        label: 'Route Management',
        path: '/routes',
        icon: Route,
        description: 'Shuttle routes and stops.',
      },
      {
        id: 'vehicles',
        label: 'Vehicle & Driver',
        path: '/vehicles',
        icon: Bus,
        description: 'Vehicles and the drivers who run them.',
      },
      {
        id: 'schedules',
        label: 'Schedule Master',
        path: '/schedules',
        icon: CalendarClock,
        description: 'Shuttle routes, schedules, and timings.',
      },
      {
        id: 'trips',
        label: 'Trips',
        path: '/trips',
        icon: MapPinned,
        description: 'Live trips and completion tracking.',
      },
    ],
  },

  {
    id: 'sales',
    label: 'Bookings & Sales',
    items: [
      {
        id: 'bookings',
        label: 'Bookings & Payments',
        path: '/bookings',
        icon: CalendarCheck,
        description: 'Shuttle bookings and payment histories.',
      },
      {
        id: 'passes',
        label: 'Pass Management',
        path: '/passes',
        icon: Ticket,
        description: 'Custom passes, shuttle passes, and purchased pass records.',
      },
    ],
  },

  {
    id: 'bulkBooking',
    label: 'Bulk & Ride Credits',
    items: [
      {
        id: 'preBooking',
        label: 'Pre-Booking',
        path: '/pre-booking',
        icon: CalendarPlus,
        permission: PERMISSIONS.PRE_BOOKING_CREATE,
        description: 'Bulk pre-book shuttle rides via CSV or Excel upload.',
      },
      {
        id: 'creditRides',
        label: 'Credit Rides',
        path: '/credit-rides',
        icon: Coins,
        permission: PERMISSIONS.CREDIT_RIDE_ASSIGN,
        description: 'Manage and issue ride credits.',
      },
      {
        id: 'freeRides',
        label: 'Free Rides',
        path: '/free-rides',
        icon: Gift,
        permission: PERMISSIONS.FREE_RIDE_ASSIGN,
        description: 'Manage and assign complimentary free rides.',
      },
    ],
  },

  {
    id: 'engagement',
    label: 'Engagement',
    items: [
      {
        id: 'holidays',
        label: 'Holidays',
        path: '/holidays',
        icon: CalendarOff,
        description: 'Manage holidays shown across the platform.',
      },
      {
        id: 'banners',
        label: 'Banners',
        path: '/banners',
        icon: GalleryHorizontal,
        description: 'Manage promotional banners shown on the app.',
      },
      {
        id: 'notifications',
        label: 'Notifications',
        path: '/notifications',
        icon: Bell,
        description: 'Send push notifications to riders.',
      },
    ],
  },

  {
    id: 'administration',
    label: 'Administration',
    items: [
      {
        id: 'adminUsers',
        label: 'Admin Users',
        path: '/admin-users',
        icon: ShieldCheck,
        requireSuperAdmin: true,
        description: 'Manage admin accounts and assign module permissions.',
      },
    ],
  },
];

/** Pinned to the bottom of the sidebar. */
export const footerNavigation = [];

/** Flat list of every navigable item with its parent (if any). */
const flatNavItems = [...navigation, ...footerNavigation].flatMap((group) =>
  group.items.flatMap((item) =>
    item.children
      ? item.children.map((child) => ({ ...child, parent: item }))
      : [{ ...item, parent: null }],
  ),
);

export function canAccessNavItem(item, { isSuperAdmin = false, permissions = [] } = {}) {
  if (!item) return false;
  if (item.requireSuperAdmin && !isSuperAdmin) return false;
  if (item.permission && !isSuperAdmin && !permissions.includes(item.permission)) return false;
  return true;
}

export function filterNavigationGroups(groups, access) {
  return groups
    .map((group) => {
      const items = group.items
        .map((item) => {
          if (item.children) {
            const visibleChildren = item.children.filter((child) =>
              canAccessNavItem(child, access),
            );
            return visibleChildren.length > 0 ? { ...item, children: visibleChildren } : null;
          }
          return canAccessNavItem(item, access) ? item : null;
        })
        .filter(Boolean);
      return items.length > 0 ? { ...group, items } : null;
    })
    .filter(Boolean);
}

export function findNavItem(pathname, access) {
  const candidates = access
    ? flatNavItems.filter(
        (item) =>
          canAccessNavItem(item, access) &&
          (!item.parent || canAccessNavItem(item.parent, access)),
      )
    : flatNavItems;

  return (
    candidates.find((item) => item.path === pathname) ??
    (pathname.startsWith('/users/')
      ? candidates.find((item) => item.id === 'users')
      : pathname.startsWith('/routes/')
        ? candidates.find((item) => item.id === 'routes')
        : pathname.startsWith('/vehicles/') || pathname.startsWith('/drivers/')
          ? candidates.find((item) => item.id === 'vehicles')
          : pathname.startsWith('/corporate/')
            ? candidates.find((item) => item.id === 'corporate')
            : pathname.startsWith('/schedules/')
              ? candidates.find((item) => item.id === 'schedules')
              : pathname.startsWith('/bookings/')
                ? candidates.find((item) => item.id === 'bookings')
                : pathname.startsWith('/passes/') || pathname.startsWith('/custom-passes/')
                  ? candidates.find((item) => item.id === 'passes')
                  : pathname.startsWith('/trips/')
                    ? candidates.find((item) => item.id === 'trips')
                    : pathname.startsWith('/holidays/')
                      ? candidates.find((item) => item.id === 'holidays')
                      : pathname.startsWith('/banners/')
                        ? candidates.find((item) => item.id === 'banners')
                        : pathname.startsWith('/notifications/')
                          ? candidates.find((item) => item.id === 'notifications')
                          : pathname.startsWith('/pre-booking/')
                            ? candidates.find((item) => item.id === 'preBooking')
                            : pathname.startsWith('/credit-rides/')
                              ? candidates.find((item) => item.id === 'creditRides')
                              : pathname.startsWith('/free-rides/')
                                ? candidates.find((item) => item.id === 'freeRides')
                                : pathname.startsWith('/admin-users/')
                                  ? candidates.find((item) => item.id === 'adminUsers')
                                  : undefined)
  );
}
