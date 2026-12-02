# Early Shuttle Admin: new frontend

React 19 + Vite + JavaScript + Tailwind CSS 4 + React Router + Redux Toolkit + native `fetch`.

This is the new frontend foundation. It is a separate project from the existing admin panel and does not change it or its backend.

## What is in this version

- **UI Kit page** (`/ui-kit`, pinned at the bottom of the sidebar): every shared component in one place, viewable in the current theme or Light vs Dark side by side

- Brand design system (colors from the logo, light and dark theme, saved choice, no flash on load)
- Reusable UI kit and app shell (sidebar, navbar, mobile drawer, breadcrumbs, profile menu)
- Authentication, fully wired to the existing backend: sign in, current admin profile, protected and public routes, sign out, 401 handling, forgot password, reset password
- A dashboard wired to the live API (`GET /admin/dashboard/analytics`). No sample or local data.
- Placeholder pages for every other module. They make **no API calls**.

## Requirements

- Node.js 20.19 or newer (22 LTS recommended)
- npm 10 or newer

## Setup

```bash
cd new-admin-panel
npm install
cp .env.example .env      # on Windows: copy .env.example .env
```

Open `.env` and set the API address:

```
VITE_API_BASE_URL=https://uat.earlyshuttle.com/api/v1
VITE_API_WITH_CREDENTIALS=true
VITE_API_TIMEOUT_MS=30000
VITE_AUTH_STORAGE=session
```

`VITE_API_BASE_URL` is the same API the old panel used (UAT and production addresses are in its `config.js`). Include the `/api/v1` part. Do not put secrets in `.env`: every `VITE_` value is visible in the browser.

## Run

```bash
npm run dev       # http://localhost:5173
npm run build     # production build into dist/
npm run preview   # serve the production build locally
npm run lint
```

## Authentication

Everything below was taken from the old panel's code, not guessed.

| Step | Request |
| --- | --- |
| Sign in | `POST /admin/auth/login` with `{ email, password }`. Token is read from `data.accessToken`. |
| Current admin | `GET /admin/auth/me` with `Authorization: Bearer <token>` |
| Send reset code | `POST /admin/auth/forgot-password` with `{ identifier }` (the admin email) |
| Save new password | `POST /admin/auth/save-password` with `{ identifier, otp, password }` |

How it behaves:

- The access token is kept in memory and `sessionStorage` (`es-access-token`), so it is cleared when the tab closes. Set `VITE_AUTH_STORAGE=local` to stay signed in after closing the browser. The app also signs out automatically when the token expires. The old panel stored it "encrypted" with a key shipped in the bundle, which is not real protection, so this version does not pretend to.
- The old panel had no refresh token, so there is none here. When the token expires or a signed-in request gets 401, the session ends and the admin is sent to sign in, then back to the page they were on.
- A 401 from sign in, forgot password or reset password means "wrong details". It shows the server message and does **not** sign anyone out.
- There is no logout endpoint in the old code. Sign out clears the token on this device.
- Password rules (8+ characters, upper, lower, number, special character) match the old panel's form validation.

## Folder structure

One rule: **a module's code is split by type, and each type has one folder named after the module.**
`features/<module>` holds only UI (components + pages). Everything else lives in the shared type folders.

```
src/
├── app/                   providers (Redux, theme, toasts) and bootstrap
├── components/            shared, reusable UI (ui, forms, data-display, feedback, common)
├── layouts/               AppLayout, AuthLayout, DashboardLayout, sidebar/navbar parts
├── routes/                AppRouter, ProtectedRoute, PublicRoute, routeConfig (ROUTES + lazy pages)
├── features/<module>/     UI ONLY
│   ├── components/        components used by this module only
│   └── pages/             route pages of this module
├── services/
│   ├── api/               apiClient, apiEndpoints (ALL routes), apiError, tokenService  (shared)
│   ├── storage/           safe localStorage wrapper                                    (shared)
│   └── <module>/          <module>.service.js (+ <module>.mapper.js if needed)
├── hooks/
│   ├── common/            hooks used by many modules
│   └── <module>/          use<Something>.js
├── config/
│   ├── app/               env.config, app.config, storageKeys
│   ├── navigation/        navigation.config (sidebar, breadcrumbs, placeholder routes)
│   └── <module>/          tabs, status lists, options, constants for the module
├── store/                 Redux store + rootReducer
│   └── <module>/          slice + selectors (only if the module needs global state)
├── utils/<module>/        schemas (zod), small helpers for the module
├── lib/                   format.js, utils.js (cn)
└── styles/                index.css, theme.css, utilities.css
```

Current modules: `auth`, `dashboard`, `ui-kit`, `errors`, `modules` (placeholder page).

## Design rules

- Flat and non-floating: 1px borders, no shadows, no pop or scale effects. Motion is limited to fades and drawer slides.
- Hover and focus change the **background and border color** only.
- The logo is the real artwork: `public/brand/logo.png` (black lettering) on light surfaces and `public/brand/logo-on-dark.png` (white lettering, same artwork) on dark surfaces. The sidebar is always dark, so it always uses the white-lettering version. The `Logo` component picks the right one.

## Design tokens

All colors live in `src/styles/theme.css` as CSS variables (`--primary`, `--accent`, `--background`, `--sidebar`, ...). Components only use semantic names such as `bg-primary` or `text-muted-foreground`, so changing a value there changes the whole app in both themes. Brand colors: lime green `#8CC63F` (primary), orange `#F7941D` (accent), near-black ink for text and the sidebar.

## Calling the API

Never call `fetch` inside a component. The flow is always: **endpoint, service, (mapper), hook, page.**

1. `services/api/apiEndpoints.js`: add the route.
2. `services/<module>/<module>.service.js`: one function per API call, using `apiClient`.
3. `services/<module>/<module>.mapper.js` (optional): turn snake_case API data into the shape the UI uses.
4. `hooks/<module>/use<Something>.js`: loading, error, data, refresh.
5. `features/<module>/pages/<Something>Page.jsx`: only renders. No fetch, no mock data.

```js
// services/userManagement/userManagement.service.js
import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

export const userManagementService = {
  list: (query, options) => apiClient.get(API_ENDPOINTS.users.list, { query, ...options }),
};
```

`apiClient` attaches the token, parses JSON, supports cancellation (`signal`), times out, ends the session on 401 and throws an `ApiError` with `message`, `status`, `errorCode` and `details`. Use `getErrorMessage(error)` to show it.

## Adding a module (example: User Management)

Create these and nothing else. The folder name is the module name, camelCase in code folders:

```
features/userManagement/components/     (module-only components)
features/userManagement/pages/UserManagementPage.jsx
services/userManagement/userManagement.service.js
hooks/userManagement/useUsers.js
config/userManagement/userManagement.config.js     (status options, table columns, etc.)
utils/userManagement/userManagement.schemas.js     (only if there is a form)
store/userManagement/                              (only if global state is needed)
```

Then wire it up:

1. `services/api/apiEndpoints.js`: add `users: { list: '/admin/user' }`.
2. `config/navigation/navigation.config.js`: enable the module's entry and remove `placeholder: true`.
3. `routes/routeConfig.js`: add the lazy page. `routes/AppRouter.jsx`: add its route.

The sidebar, breadcrumbs and navbar need no change.

## Not built yet (on purpose)

- Business module pages and APIs (only authentication and the dashboard are real)
- Profile settings page, notifications list and global search (the UI shells are in place)
- MultiSelect, DatePicker, DateRangePicker and ContextMenu components. They need extra packages, so they will be added when the first module needs them.
- Recharts. The dashboard uses a small dependency-free bar chart so the frame can be swapped later.

## To confirm with the backend team

- Shape of the `/admin/auth/me` profile. The UI reads `name`, `full_name`, `first_name`/`last_name` and `email`. Adjust `utils/auth/userDisplay.js` once confirmed.
- Whether UAT allows browser requests from `http://localhost:5173` with credentials. The old panel did this, so it should.
- List defaults. The old code used `?page=15&limit=10` in one place, which looks like a mistake.
