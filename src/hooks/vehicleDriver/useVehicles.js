import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeVehicleList } from '@/services/vehicleDriver/vehicleDriver.mapper';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export function useVehicles(query) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    vehicleDriverService
      .listVehicles(query, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeVehicleList(response), loading: false, error: null }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [query, reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
