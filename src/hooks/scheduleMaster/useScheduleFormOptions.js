import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import {
  normalizeDriverList,
  normalizeVehicleList,
} from '@/services/vehicleDriver/vehicleDriver.mapper';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

const INITIAL_LIMIT = 20;

export function useScheduleFormOptions() {
  const [state, setState] = useState({
    drivers: [],
    vehicles: [],
    loading: true,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      vehicleDriverService.listDrivers(
        { tab: 'drivers', is_active: 'true', page: 1, limit: INITIAL_LIMIT },
        { signal: controller.signal },
      ),
      vehicleDriverService.listVehicles(
        { tab: 'vehicles', is_active: 'true', page: 1, limit: INITIAL_LIMIT },
        { signal: controller.signal },
      ),
    ])
      .then(([driversRes, vehiclesRes]) => {
        setState({
          drivers: normalizeDriverList(driversRes).drivers,
          vehicles: normalizeVehicleList(vehiclesRes).vehicles,
          loading: false,
          error: null,
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
