import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BOOKING_DATE_QUERY_PARAMS,
  SCHEDULE_PAGE_SIZE,
} from '@/config/scheduleMaster/scheduleMaster.config';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBookingStatsList } from '@/services/scheduleMaster/scheduleMaster.mapper';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

export function useScheduleBookingStats(
  scheduleId,
  { page = 1, limit = SCHEDULE_PAGE_SIZE, from = '', to = '' } = {},
) {
  const [reloadKey, setReloadKey] = useState(0);
  const cleanFrom = from ? String(from).trim() : '';
  const cleanTo = to ? String(to).trim() : '';
  const requestKey = scheduleId
    ? `${scheduleId}:${page}:${limit}:${cleanFrom}:${cleanTo}:${reloadKey}`
    : null;

  const [state, setState] = useState({ data: null, error: null, settledKey: null });
  const requestIdRef = useRef(0);

  useEffect(() => {
    if (!requestKey || !scheduleId) return undefined;
    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    const query = { page, limit };
    if (cleanFrom) query[BOOKING_DATE_QUERY_PARAMS.from] = cleanFrom;
    if (cleanTo) query[BOOKING_DATE_QUERY_PARAMS.to] = cleanTo;

    scheduleMasterService
      .bookingStats(scheduleId, query, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        setState({
          data: normalizeBookingStatsList(response),
          error: null,
          settledKey: requestKey,
        });
      })
      .catch((error) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        setState((current) => ({
          ...current,
          error: getErrorMessage(error),
          settledKey: requestKey,
        }));
      });

    return () => controller.abort();
  }, [cleanFrom, cleanTo, limit, page, requestKey, scheduleId]);

  const loading = Boolean(requestKey && state.settledKey !== requestKey);

  return {
    data: requestKey ? state.data : null,
    error: loading ? null : state.error,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
