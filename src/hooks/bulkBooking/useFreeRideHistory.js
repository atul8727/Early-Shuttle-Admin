import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FREE_RIDE_HISTORY_PAGE_SIZE } from '@/config/bulkBooking/bulkBooking.config';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeFreeRideHistory } from '@/services/bulkBooking/bulkBooking.mapper';
import { bulkBookingService } from '@/services/bulkBooking/bulkBooking.service';

const SEARCH_DEBOUNCE_MS = 400;
const EMPTY_SUMMARY = { totalAssigned: 0, totalUsed: 0, totalExpired: 0 };
const EMPTY_PAGINATION = {
  page: 1,
  limit: FREE_RIDE_HISTORY_PAGE_SIZE,
  total: 0,
  total_pages: 1,
};

export function useFreeRideHistory({ enabled = true, initialUserId = '' } = {}) {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({
    fromDate: '',
    toDate: '',
    action: '',
    source: '',
    search: '',
    userId: initialUserId,
  });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [prevUserId, setPrevUserId] = useState(initialUserId);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    summary: EMPTY_SUMMARY,
    logs: [],
    pagination: EMPTY_PAGINATION,
    error: null,
    settledKey: null,
  });

  const requestIdRef = useRef(0);

  if (initialUserId !== prevUserId) {
    setPrevUserId(initialUserId);
    setPage(1);
    setFilters((current) => ({ ...current, userId: initialUserId }));
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const dateRangeError =
    filters.fromDate && filters.toDate && filters.fromDate > filters.toDate
      ? 'From date cannot be later than To date.'
      : '';

  const queryParams = useMemo(() => {
    const params = {
      page,
      limit: FREE_RIDE_HISTORY_PAGE_SIZE,
    };
    if (filters.fromDate) params.from_date = filters.fromDate;
    if (filters.toDate) params.to_date = filters.toDate;
    if (filters.action) params.action = filters.action;
    if (filters.source) params.source = filters.source;
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
    if (filters.userId) params.user_id = filters.userId;
    return params;
  }, [
    debouncedSearch,
    filters.action,
    filters.fromDate,
    filters.source,
    filters.toDate,
    filters.userId,
    page,
  ]);

  const requestKey =
    enabled && !dateRangeError ? `${JSON.stringify(queryParams)}:${reloadKey}` : null;

  useEffect(() => {
    if (!requestKey) return undefined;

    const controller = new AbortController();
    const currentRequestId = ++requestIdRef.current;

    bulkBookingService
      .getFreeRideHistory(queryParams, { signal: controller.signal })
      .then((response) => {
        if (controller.signal.aborted || currentRequestId !== requestIdRef.current) return;
        const normalized = normalizeFreeRideHistory(response);
        setState({
          summary: normalized.summary,
          logs: normalized.logs,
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
  }, [queryParams, requestKey]);

  const setFilter = useCallback((key, value) => {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
    if (key === 'search' && !value) {
      setDebouncedSearch('');
    }
  }, []);

  const clearFilters = useCallback(() => {
    setPage(1);
    setDebouncedSearch('');
    setFilters({
      fromDate: '',
      toDate: '',
      action: '',
      source: '',
      search: '',
      userId: '',
    });
  }, []);

  const refetch = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const loading = Boolean(requestKey) && state.settledKey !== requestKey;

  return {
    summary: state.summary,
    logs: state.logs,
    pagination: state.pagination,
    page,
    setPage,
    filters,
    setFilter,
    clearFilters,
    dateRangeError,
    loading,
    error: !loading && !dateRangeError ? state.error : null,
    refetch,
  };
}
