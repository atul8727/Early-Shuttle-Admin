import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Logo } from '@/components/common/Logo';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { appConfig } from '@/app/config/app.config';

/** Dashed route line with stops: the one brand moment on the sign-in screens. */
function RouteLine() {
  return (
    <svg viewBox="-16 0 456 230" fill="none" aria-hidden="true" className="w-full max-w-md">
      <path
        d="M10 190 C 90 190, 90 110, 170 110 S 270 40, 330 40 S 400 90, 410 90"
        stroke="var(--primary)"
        strokeWidth="3"
        strokeDasharray="2 10"
        strokeLinecap="round"
      />
      {[
        [10, 190],
        [170, 110],
        [330, 40],
        [410, 90],
      ].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle
            cx={cx}
            cy={cy}
            r="11"
            fill="var(--sidebar)"
            stroke="var(--primary)"
            strokeWidth="3"
          />
          <circle cx={cx} cy={cy} r="4" fill="var(--accent)" />
        </g>
      ))}
    </svg>
  );
}

/** Split layout for sign-in, forgot password and reset password. */
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <Logo onDark size="lg" />
        <div className="space-y-8">
          <RouteLine />
          <div className="max-w-sm space-y-3">
            <h2 className="font-display text-4xl font-extrabold leading-tight text-white">
              {appConfig.tagline}.
            </h2>
            <p className="text-sidebar-muted">
              Manage routes, riders, drivers and bookings from one place.
            </p>
          </div>
        </div>
        <p className="text-xs text-sidebar-muted">
          © {appConfig.year} {appConfig.name}
        </p>
      </aside>

      <div className="relative flex flex-col px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between lg:justify-end">
          <Logo size="md" className="lg:hidden" />
          <ThemeToggle />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          <Suspense fallback={<LoadingState label="Loading" />}>
            <Outlet />
          </Suspense>
        </main>
        <p className="text-center text-xs text-muted-foreground lg:hidden">
          © {appConfig.year} {appConfig.name}
        </p>
      </div>
    </div>
  );
}
