import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeExpiringPassList } from '@/services/dashboard/dashboard.mapper';
import { dashboardService } from '@/services/dashboard/dashboard.service';

const DEFAULT_LIMIT = 10;
const EMPTY_PAGINATION = { page: 1, limit: DEFAULT_LIMIT, total: 0, total_pages: 0 };

const PASS_LIST_FETCHERS = {
  'expiring-today': dashboardService.getExpiringTodayPasses,
  'expiring-this-week': dashboardService.getExpiringThisWeekPasses,
};

export function useDashboardExpiringPasses(kind) {
  const [page, setPage] = useState(1);
  const [type, setTypeState] = useState('all');
  const [reloadKey, setReloadKey] = useState(0);
  const [prevKind, setPrevKind] = useState(kind);
  const [state, setState] = useState({
    passes: [],
    pagination: EMPTY_PAGINATION,
    error: null,
    settledKey: null,
  });

  const requestIdRef = useRef(0);

  if (kind !== prevKind) {
    setPrevKind(kind);
    setPage(1);
    setTypeState('all');
  }

  const fetcher = kind ? PASS_LIST_FETCHERS[kind] : null;
  const isApiSupportedKind = Boolean(fetcher);

  const requestKey = isApiSupportedKind
    ? `${kind}:${page}:${DEFAULT_LIMIT}:${type}:${reloadKey}`
    : null;

  useEffect(() => {
    if (!fetcher || !requestKey) return undefined;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    fetcher(
      { page, limit: DEFAULT_LIMIT, type },
      { signal: controller.signal },
    )
      .then((response) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        const normalized = normalizeExpiringPassList(response);
        setState({
          passes: normalized.passes,
          pagination: normalized.pagination,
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
  }, [fetcher, page, requestKey, type]);

  const setType = useCallback((nextType) => {
    setPage(1);
    setTypeState(nextType || 'all');
  }, []);

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const loading = Boolean(isApiSupportedKind) && state.settledKey !== requestKey;

  return {
    passes: isApiSupportedKind ? state.passes : [],
    pagination: isApiSupportedKind ? state.pagination : EMPTY_PAGINATION,
    page,
    limit: DEFAULT_LIMIT,
    type,
    setPage,
    setType,
    loading,
    error: isApiSupportedKind ? state.error : null,
    refetch,
  };
}
