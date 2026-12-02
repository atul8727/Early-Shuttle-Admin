# Prompt for Claude Code / Antigravity

You are working on **Early Shuttle Admin**: React 19 + Vite + JavaScript (no TypeScript) + Tailwind CSS 4 + React Router + Redux Toolkit + native `fetch`.

## Hard rules
1. **UI must not change.** Reuse the components in `src/components` (ui, forms, data-display, feedback, common). Do not restyle them.
2. **Tailwind only.** Use the semantic tokens from `src/styles/theme.css` (`bg-primary`, `text-muted-foreground`, ...). No new CSS files, no inline style blocks.
3. **No new libraries.** Use only what is already in `package.json`.
4. **No mock, sample or hardcoded data in pages, hooks or components.** All numbers and lists come from the API. Only loading, empty and error states are allowed when data is missing. When an API is connected, delete the local data it replaced.
5. **Never call `fetch` in a component.** Use `apiClient` from `src/services/api/apiClient.js`.
6. **Do not create extra folders inside `features/<module>`.** It has only `components/` and `pages/`.

## Folder rule (one folder per module, per type)
```
src/
├── features/<module>/{components,pages}      UI only
├── services/<module>/<module>.service.js     API calls (+ <module>.mapper.js)
├── hooks/<module>/use*.js                    data hooks
├── config/<module>/*.js                      constants, tabs, status lists, options
├── utils/<module>/*.js                       zod schemas, helpers
├── store/<module>/*.js                       Redux slice/selectors (only if global state is needed)
├── services/api/                             shared: apiClient, apiEndpoints, apiError, tokenService
├── config/app, config/navigation             shared config
└── components/                               shared reusable UI
```
Module folder names are camelCase, for example `userManagement`.

## How to add a module (example: User Management)
1. Add the routes in `src/services/api/apiEndpoints.js` (grouped under the module key).
2. Create `services/userManagement/userManagement.service.js`. One function per API call, returns the API response. If the response needs reshaping, add `userManagement.mapper.js` (snake_case to camelCase, numbers, defaults).
3. Create `hooks/userManagement/useUsers.js`. It returns `{ data, loading, error, refresh }`, cancels in-flight requests with `AbortController`, and keeps old data on screen while refreshing.
4. Put constants in `config/userManagement/userManagement.config.js` (status options, filters, table columns).
5. Build `features/userManagement/pages/UserManagementPage.jsx` and any module-only parts in `features/userManagement/components/`. Pages only render. Use `PageContainer`, `PageHeader`, `DataTable`/`Table`, `Pagination`, `TableToolbar`, `FilterDropdown`, `StatusBadge`, `EmptyState`, `ErrorState`, `Skeleton`.
6. Enable the module in `config/navigation/navigation.config.js` (remove `placeholder: true`), add the lazy import to `routes/routeConfig.js`, add the route in `routes/AppRouter.jsx`.
7. Run `npm run lint` and `npm run build`. Both must pass.

## API conventions
- Base URL comes from `VITE_API_BASE_URL`. Auth header is added by `apiClient`.
- Lists use `?page=1&limit=10`. Show `loading` as skeletons, `error` as `ErrorState` with retry, empty as `EmptyState`.
- Show errors with `getErrorMessage(error)`. Show success and failure toasts with `sonner`.

## Already wired
- `auth`: login, me, forgot password, reset password.
- `dashboard`: `GET /admin/dashboard/analytics` (users, bookings, earnings, passes).

## Done checklist for every task
- [ ] No data hardcoded in UI files
- [ ] New code is in the correct per-module folders above
- [ ] Imports use the `@/` alias
- [ ] `npm run lint` and `npm run build` pass
