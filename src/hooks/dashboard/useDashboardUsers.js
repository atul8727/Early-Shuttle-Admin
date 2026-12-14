import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeUserList } from '@/services/dashboard/dashboard.mapper';
import { dashboardService } from '@/services/dashboard/dashboard.service';

const DEFAULT_LIMIT = 10;
const SEARCH_DEBOUNCE_MS = 400;
const EMPTY_PAGINATION = { page: 1, limit: DEFAULT_LIMIT, total: 0, total_pages: 0 };

const USER_LIST_FETCHERS = {
  active: dashboardService.getActiveUsers,
  'non-active': dashboardService.getNonActiveUsers,
  'today-registered': dashboardService.getTodayRegisteredUsers,
};

export function useDashboardUsers(kind) {
  const [page, setPage] = useState(1);
  const [search, setSearchState] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [prevKind, setPrevKind] = useState(kind);
  const [state, setState] = useState({
    users: [],
    pagination: EMPTY_PAGINATION,
    error: null,
    settledKey: null,
  });

  const requestIdRef = useRef(0);

  if (kind !== prevKind) {
    setPrevKind(kind);
    setPage(1);
    setSearchState('');
    setDebouncedSearch('');
  }

  const fetcher = kind ? USER_LIST_FETCHERS[kind] : null;
  const isApiSupportedKind = Boolean(fetcher);

  useEffect(() => {
    if (!isApiSupportedKind) return undefined;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [isApiSupportedKind, search]);

  const requestKey = isApiSupportedKind
    ? `${kind}:${page}:${DEFAULT_LIMIT}:${debouncedSearch}:${reloadKey}`
    : null;

  useEffect(() => {
    if (!fetcher || !requestKey) return undefined;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    fetcher(
      { page, limit: DEFAULT_LIMIT, search: debouncedSearch },
      { signal: controller.signal },
    )
      .then((response) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        const normalized = normalizeUserList(response);
        setState({
          users: normalized.users,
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
  }, [debouncedSearch, fetcher, page, requestKey]);

  const setSearch = useCallback((nextSearch) => {
    setPage(1);
    setSearchState(nextSearch);
  }, []);

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const loading = Boolean(isApiSupportedKind) && state.settledKey !== requestKey;

  return {
    users: isApiSupportedKind ? state.users : [],
    pagination: isApiSupportedKind ? state.pagination : EMPTY_PAGINATION,
    page,
    limit: DEFAULT_LIMIT,
    search,
    setPage,
    setSearch,
    loading,
    error: isApiSupportedKind && !loading ? state.error : null,
    refetch,
  };
}
