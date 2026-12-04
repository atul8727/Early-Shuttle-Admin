import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBookingUsersResponse } from '@/services/scheduleMaster/scheduleMaster.mapper';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

export function useScheduleBookingUsers(scheduleId, date, enabled = true) {
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = enabled && scheduleId && date ? `${scheduleId}:${date}:${reloadKey}` : null;
  const [state, setState] = useState({ data: null, error: null, settledKey: null });

  useEffect(() => {
    if (!requestKey) return undefined;
    const controller = new AbortController();

    scheduleMasterService
      .bookingUsers(scheduleId, { date }, { signal: controller.signal })
      .then((response) =>
        setState({
          data: normalizeBookingUsersResponse(response),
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
  }, [date, requestKey, scheduleId]);

  const loading = Boolean(requestKey && state.settledKey !== requestKey);

  return {
    data: requestKey ? state.data : null,
    error: loading ? null : state.error,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
