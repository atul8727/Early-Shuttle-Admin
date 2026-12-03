import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import {
  normalizeDriverList,
  normalizeVehicleList,
} from '@/services/vehicleDriver/vehicleDriver.mapper';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

const PAGE_LIMIT = 10;
const MAX_PAGES = 20;

async function fetchAllPages(fetchPage, normalizePage, baseQuery, signal) {
  const firstResponse = await fetchPage({ ...baseQuery, page: 1, limit: PAGE_LIMIT }, { signal });
  const firstPage = normalizePage(firstResponse);
  const items = [...(firstPage.items ?? [])];
  const totalPages = Math.min(Number(firstPage.pagination?.total_pages) || 1, MAX_PAGES);

  if (totalPages > 1) {
    const pageNumbers = Array.from({ length: totalPages - 1 }, (_, idx) => idx + 2);
    const restResponses = await Promise.all(
      pageNumbers.map((page) => fetchPage({ ...baseQuery, page, limit: PAGE_LIMIT }, { signal })),
    );
    restResponses.forEach((res) => {
      const normalized = normalizePage(res);
      items.push(...(normalized.items ?? []));
    });
  }

  return items;
}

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
      fetchAllPages(
        vehicleDriverService.listDrivers,
        (res) => {
          const parsed = normalizeDriverList(res);
          return { items: parsed.drivers, pagination: parsed.pagination };
        },
        { tab: 'drivers', is_active: 'true' },
        controller.signal,
      ),
      fetchAllPages(
        vehicleDriverService.listVehicles,
        (res) => {
          const parsed = normalizeVehicleList(res);
          return { items: parsed.vehicles, pagination: parsed.pagination };
        },
        { tab: 'vehicles', is_active: 'true' },
        controller.signal,
      ),
    ])
      .then(([drivers, vehicles]) => {
        setState({ drivers, vehicles, loading: false, error: null });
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
