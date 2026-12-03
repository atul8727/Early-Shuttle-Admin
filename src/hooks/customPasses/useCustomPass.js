import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeCustomPassDetail } from '@/services/customPasses/customPasses.mapper';
import { customPassesService } from '@/services/customPasses/customPasses.service';

export function useCustomPass(customPassId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!customPassId) return undefined;
    const controller = new AbortController();
    customPassesService
      .get(customPassId, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeCustomPassDetail(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [customPassId, reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
