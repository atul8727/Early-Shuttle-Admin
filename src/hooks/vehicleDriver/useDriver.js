import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeDriverDetail } from '@/services/vehicleDriver/vehicleDriver.mapper';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export function useDriver(driverId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!driverId) return undefined;
    const controller = new AbortController();
    vehicleDriverService
      .getDriver(driverId, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeDriverDetail(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [driverId, reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
