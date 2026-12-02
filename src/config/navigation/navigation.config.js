import { Building2, Bus, LayoutDashboard, Palette, Route, Users } from 'lucide-react';
// Icons for the modules that are commented out below. Add them back to the import above when you re-enable a module:
// BadgePercent, Bell, Building2, CalendarCheck, CalendarClock, CalendarOff, Bus, CreditCard,
// GalleryHorizontal, MapPinned, Route, Ticket, Users

/**
 * Single source of truth for navigation, breadcrumbs and placeholder routes.
 * To add a module: add one item here (and a route if it has a real page). The sidebar does not change.
 *
 * item:  { id, label, path, icon, description }
 * group item with `children` renders as an expandable menu and has no path of its own.
 * `placeholder: true` means the route renders the "coming soon" page until the module is built.
 *
 * Modules other than Dashboard are commented out for now. Comment a whole group (not single items) so the
 * sidebar does not show an empty group title.
 */
export const navigation = [
  {
    id: 'overview',
    label: 'Overview',
    items: [{ id: 'dashboard', label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard }],
  },

  {
    id: 'operations',
    label: 'Operations',
    items: [
      {
        id: 'users',
        label: 'User Management',
        path: '/users',
        icon: Users,
        description: 'Riders and their accounts.',
      },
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
        id: 'corporate',
        label: 'Corporate',
        path: '/corporate',
        icon: Building2,
        description: 'Corporate offices and their employees.',
      },
    ],
  },

  // {
  //   id: 'operations',
  //   label: 'Operations',
  //   items: [
  //     {
  //       id: 'users',
  //       label: 'User Management',
  //       path: '/user-management',
  //       icon: Users,
  //       placeholder: true,
  //       description: 'Riders and their accounts.',
  //     },
  //     {
  //       id: 'routes',
  //       label: 'Route Management',
  //       path: '/route-management',
  //       icon: Route,
  //       placeholder: true,
  //       description: 'Shuttle routes and stops.',
  //     },
  //     {
  //       id: 'vehicles',
  //       label: 'Vehicle & Driver',
  //       path: '/vehicle-and-driver',
  //       icon: Bus,
  //       placeholder: true,
  //       description: 'Vehicles and the drivers who run them.',
  //     },
  //     {
  //       id: 'corporate',
  //       label: 'Corporate',
  //       path: '/corporate',
  //       icon: Building2,
  //       placeholder: true,
  //       description: 'Corporate offices and their employees.',
  //     },
  //     {
  //       id: 'schedule',
  //       label: 'Schedule Master',
  //       path: '/schedule-master',
  //       icon: CalendarClock,
  //       placeholder: true,
  //       description: 'Shuttle schedules.',
  //     },
  //     {
  //       id: 'bookings',
  //       label: 'Bookings',
  //       path: '/bookings',
  //       icon: CalendarCheck,
  //       placeholder: true,
  //       description: 'Ride bookings.',
  //     },
  //     {
  //       id: 'trips',
  //       label: 'Trips',
  //       path: '/trips',
  //       icon: MapPinned,
  //       placeholder: true,
  //       description: 'Trips on the road.',
  //     },
  //   ],
  // },

  // {
  //   id: 'passes',
  //   label: 'Sales',
  //   items: [
  //     {
  //       id: 'passes-menu',
  //       label: 'Passes & Payments',
  //       icon: Ticket,
  //       children: [
  //         {
  //           id: 'pass-management',
  //           label: 'Pass Management',
  //           path: '/pass-management',
  //           icon: BadgePercent,
  //           placeholder: true,
  //           description: 'Pass plans and purchased passes.',
  //         },
  //         {
  //           id: 'custom-pass',
  //           label: 'Custom Pass',
  //           path: '/custom-pass',
  //           icon: Ticket,
  //           placeholder: true,
  //           description: 'Custom passes.',
  //         },
  //         {
  //           id: 'payment-history',
  //           label: 'Payment History',
  //           path: '/payment-history',
  //           icon: CreditCard,
  //           placeholder: true,
  //           description: 'Payments received.',
  //         },
  //       ],
  //     },
  //   ],
  // },

  // {
  //   id: 'engagement',
  //   label: 'Engagement',
  //   items: [
  //     {
  //       id: 'notifications',
  //       label: 'Notifications',
  //       path: '/notifications',
  //       icon: Bell,
  //       placeholder: true,
  //       description: 'Notifications sent to riders and drivers.',
  //     },
  //     {
  //       id: 'holidays',
  //       label: 'Holidays',
  //       path: '/holidays',
  //       icon: CalendarOff,
  //       placeholder: true,
  //       description: 'Holidays when shuttles do not run.',
  //     },
  //     {
  //       id: 'banners',
  //       label: 'Banners',
  //       path: '/banners',
  //       icon: GalleryHorizontal,
  //       placeholder: true,
  //       description: 'Banners shown in the rider app.',
  //     },
  //   ],
  // },
];

/** Pinned to the bottom of the sidebar. */
export const footerNavigation = [
  {
    id: 'developer',
    label: 'Developer',
    items: [{ id: 'ui-kit', label: 'UI Kit', path: '/ui-kit', icon: Palette }],
  },
];

/** Flat list of every navigable item with its parent (if any). */
export const flatNavItems = [...navigation, ...footerNavigation].flatMap((group) =>
  group.items.flatMap((item) =>
    item.children
      ? item.children.map((child) => ({ ...child, parent: item }))
      : [{ ...item, parent: null }],
  ),
);

export const placeholderModules = flatNavItems.filter((item) => item.placeholder);

export const findNavItem = (pathname) =>
  flatNavItems.find((item) => item.path === pathname) ??
  (pathname.startsWith('/users/')
    ? flatNavItems.find((item) => item.id === 'users')
    : pathname.startsWith('/routes/')
      ? flatNavItems.find((item) => item.id === 'routes')
      : pathname.startsWith('/vehicles/') || pathname.startsWith('/drivers/')
        ? flatNavItems.find((item) => item.id === 'vehicles')
        : pathname.startsWith('/corporate/')
          ? flatNavItems.find((item) => item.id === 'corporate')
          : undefined);
