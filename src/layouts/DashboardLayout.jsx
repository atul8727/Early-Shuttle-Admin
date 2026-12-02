import { Suspense, useCallback, useState } from 'react';
import { Outlet } from 'react-router';
import { STORAGE_KEYS } from '@/config/app/storageKeys';
import { storage } from '@/services/storage/storage';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Sidebar } from './components/Sidebar';
import { MobileSidebar } from './components/MobileSidebar';
import { Navbar } from './components/Navbar';

/** Authenticated shell: sidebar + navbar + scrolling content area. Used by every module page. */
export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(
    () => storage.get(STORAGE_KEYS.sidebarCollapsed) === 'true',
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((value) => {
      storage.set(STORAGE_KEYS.sidebarCollapsed, String(!value));
      return !value;
    });
  }, []);

  return (
    <div className="flex min-h-screen">
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} />
      <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          collapsed={collapsed}
          onToggleCollapsed={toggleCollapsed}
          onOpenMobile={() => setMobileOpen(true)}
        />
        <main id="main-content" className="flex-1 p-4 sm:p-6 lg:p-8">
          <Suspense fallback={<LoadingState label="Loading page" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
