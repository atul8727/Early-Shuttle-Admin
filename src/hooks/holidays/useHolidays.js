import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeHolidayList } from '@/services/holidays/holidays.mapper';
import { holidaysService } from '@/services/holidays/holidays.service';

export function useHolidays(query) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    holidaysService
      .list(query, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeHolidayList(response), loading: false, error: null }),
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
