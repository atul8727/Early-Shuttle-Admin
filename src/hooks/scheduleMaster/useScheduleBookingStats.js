import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBookingStatsList } from '@/services/scheduleMaster/scheduleMaster.mapper';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

export function useScheduleBookingStats(scheduleId) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = scheduleId ? `${scheduleId}:${reloadKey}` : null;
  const [state, setState] = useState({ data: null, error: null, settledKey: null });

  useEffect(() => {
    if (!requestKey) return undefined;
    const controller = new AbortController();
    scheduleMasterService
      .bookingStats(scheduleId, { signal: controller.signal })
      .then((response) =>
        setState({
          data: normalizeBookingStatsList(response),
          error: null,
          settledKey: requestKey,
        }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({
            ...current,
            error: getErrorMessage(error),
            settledKey: requestKey,
          }));
        }
      });
    return () => controller.abort();
  }, [requestKey, scheduleId]);

  const loading = Boolean(requestKey && state.settledKey !== requestKey);

  return {
    data: state.data,
    error: loading ? null : state.error,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
