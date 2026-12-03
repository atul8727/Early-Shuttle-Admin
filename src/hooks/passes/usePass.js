import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizePassDetail } from '@/services/passes/passes.mapper';
import { passesService } from '@/services/passes/passes.service';

export function usePass(passId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!passId) return undefined;
    const controller = new AbortController();
    passesService
      .get(passId, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizePassDetail(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [passId, reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
