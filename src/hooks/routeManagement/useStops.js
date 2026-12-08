import { useCallback, useEffect, useMemo, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeStopList } from '@/services/routeManagement/routeManagement.mapper';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';

export function useStops(query) {
  const [reloadKey, setReloadKey] = useState(0);
  const queryKey = useMemo(() => JSON.stringify(query ?? {}), [query]);
  const requestKey = `${queryKey}:${reloadKey}`;
  const [state, setState] = useState({ data: null, error: null, settledKey: null });

  useEffect(() => {
    const controller = new AbortController();
    stopManagementService
      .list(query, { signal: controller.signal })
      .then((response) =>
        setState({
          data: normalizeStopList(response),
          error: null,
          settledKey: requestKey,
        }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({
            ...current,
            error: getErrorMessage(error),
            settledKey: requestKey,
          }));
        }
      });

    return () => controller.abort();
  }, [query, requestKey]);

  const loading = state.settledKey !== requestKey;

  return {
    data: state.data,
    error: loading ? null : state.error,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
