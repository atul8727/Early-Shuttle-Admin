import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBookingsList } from '@/services/bookings/bookings.mapper';
import { bookingsService } from '@/services/bookings/bookings.service';

export function useBookings(query) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    bookingsService
      .listBookings(query, { signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeBookingsList(response), loading: false, error: null }),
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
