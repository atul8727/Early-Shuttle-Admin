import { useCallback, useEffect, useState } from 'react';
import { dashboardService } from '@/features/dashboard/services/dashboard.service';
import { normalizeAnalytics } from '@/features/dashboard/services/dashboard.mapper';
import { getErrorMessage } from '@/services/api/apiError';

/**
 * Loads dashboard analytics once on mount and again on `refresh()`.
 * Old data stays on screen while a refresh is running, and an in-flight request is cancelled on unmount.
 */
export function useDashboardAnalytics() {
  const [state, setState] = useState({ data: null, loading: true, error: null, updatedAt: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    dashboardService
      .getAnalytics({ signal: controller.signal })
      .then((response) => {
        setState({
          data: normalizeAnalytics(response),
          loading: false,
          error: null,
          updatedAt: new Date(),
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
      });

    return () => controller.abort();
  }, [reloadKey]);

  const refresh = useCallback(() => {
    setState((current) => ({ ...current, loading: true, error: null }));
    setReloadKey((key) => key + 1);
  }, []);

  return { ...state, refresh };
}