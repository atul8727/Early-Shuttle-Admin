import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeRouteDetail } from '@/services/routeManagement/routeManagement.mapper';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

export function useRoute(routeId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!routeId) return undefined;
    const controller = new AbortController();
    routeManagementService
      .get(routeId, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeRouteDetail(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [reloadKey, routeId]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
