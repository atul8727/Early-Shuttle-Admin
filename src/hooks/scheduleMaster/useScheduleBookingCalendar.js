import { format } from 'date-fns';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBookingCalendar } from '@/services/scheduleMaster/scheduleMaster.mapper';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

const EMPTY_DATES = new Set();
const EMPTY_COUNTS = {};

function toMonthKey(month) {
  if (!month) return '';
  if (month instanceof Date) {
    return Number.isNaN(month.getTime()) ? '' : format(month, 'yyyy-MM');
  }
  const str = String(month).trim();
  const match = str.match(/^(\d{4}-\d{2})/);
  return match ? match[1] : '';
}

export function useScheduleBookingCalendar(scheduleId, month, enabled = false) {
  const monthKey = toMonthKey(month);
  const cacheKey = scheduleId && monthKey ? `${scheduleId}:${monthKey}` : null;
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    dataByKey: {},
    errorByKey: {},
    settledKey: null,
  });

  const requestIdRef = useRef(0);
  const cached = cacheKey ? state.dataByKey[cacheKey] : undefined;
  const requestKey = enabled && cacheKey && !cached ? `${cacheKey}:${reloadKey}` : null;

  useEffect(() => {
    if (!requestKey || !cacheKey || !scheduleId || !monthKey) return undefined;
    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    scheduleMasterService
      .bookingCalendar(scheduleId, { month: monthKey }, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        const normalized = normalizeBookingCalendar(response);
        setState((current) => ({
          dataByKey: { ...current.dataByKey, [cacheKey]: normalized },
          errorByKey: { ...current.errorByKey, [cacheKey]: null },
          settledKey: requestKey,
        }));
      })
      .catch((error) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        setState((current) => ({
          ...current,
          errorByKey: { ...current.errorByKey, [cacheKey]: getErrorMessage(error) },
          settledKey: requestKey,
        }));
      });

    return () => controller.abort();
  }, [cacheKey, monthKey, requestKey, scheduleId]);

  const loading = Boolean(requestKey && state.settledKey !== requestKey);
  const error = requestKey && !loading && cacheKey ? (state.errorByKey[cacheKey] ?? null) : null;

  return {
    dates: cached?.dates ?? EMPTY_DATES,
    counts: cached?.counts ?? EMPTY_COUNTS,
    loading,
    error,
    retry: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
