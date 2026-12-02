import { Suspense } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { LoadingState } from '@/components/feedback/LoadingState';

/** Root route element: wraps every page, shows a loader while lazy routes load. */
export default function AppLayout() {
  return (
    <>
      <Suspense fallback={<LoadingState fullScreen label="Loading page" />}>
        <Outlet />
      </Suspense>
      <ScrollRestoration />
    </>
  );
}
