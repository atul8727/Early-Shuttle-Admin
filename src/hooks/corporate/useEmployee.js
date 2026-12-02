import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeEmployeeDetail } from '@/services/corporate/corporate.mapper';
import { corporateService } from '@/services/corporate/corporate.service';

export function useEmployee(employeeId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!employeeId) return undefined;
    const controller = new AbortController();
    corporateService
      .getEmployee(employeeId, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeEmployeeDetail(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [employeeId, reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
