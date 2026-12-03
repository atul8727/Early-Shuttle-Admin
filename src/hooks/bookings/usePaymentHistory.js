import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizePaymentHistoryList } from '@/services/bookings/bookings.mapper';
import { bookingsService } from '@/services/bookings/bookings.service';

export function usePaymentHistory(query) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    bookingsService
      .listPaymentHistories(query, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizePaymentHistoryList(response), loading: false, error: null }),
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
