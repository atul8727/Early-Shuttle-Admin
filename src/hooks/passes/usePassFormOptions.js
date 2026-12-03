import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeCustomPassTypesList } from '@/services/passes/passes.mapper';
import { passesService } from '@/services/passes/passes.service';
import { normalizeRouteList } from '@/services/routeManagement/routeManagement.mapper';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

const PAGE_LIMIT = 10;
const MAX_PAGES = 50;

async function fetchAllPages(fetchPage, normalizePage, baseQuery, signal) {
  const firstResponse = await fetchPage({ ...baseQuery, page: 1, limit: PAGE_LIMIT }, { signal });
  const firstPage = normalizePage(firstResponse);
  const items = [...(firstPage.items ?? [])];
  const totalPages = Math.min(Number(firstPage.totalPages) || 1, MAX_PAGES);

  if (totalPages > 1) {
    const pageNumbers = Array.from({ length: totalPages - 1 }, (_, idx) => idx + 2);
    const restResponses = await Promise.all(
      pageNumbers.map((page) => fetchPage({ ...baseQuery, page, limit: PAGE_LIMIT }, { signal })),
    );
    restResponses.forEach((res) => {
      const normalized = normalizePage(res);
      items.push(...(normalized.items ?? []));
    });
  }

  return items;
}

export function usePassFormOptions() {
  const [state, setState] = useState({
    customPassTypes: [],
    routes: [],
    loading: true,
    error: null,
  });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      fetchAllPages(
        passesService.listCustomPassTypes,
        (res) => {
          const parsed = normalizeCustomPassTypesList(res);
          return {
            items: parsed.customPassTypes,
            totalPages: parsed.pagination?.total_pages ?? 1,
          };
        },
        { is_active: 'true' },
        controller.signal,
      ),
      fetchAllPages(
        routeManagementService.list,
        (res) => {
          const parsed = normalizeRouteList(res);
          return {
            items: parsed.routes,
            totalPages: parsed.pagination?.total_pages ?? parsed.pagination?.totalPages ?? 1,
          };
        },
        {},
        controller.signal,
      ),
    ])
      .then(([customPassTypes, routes]) => {
        setState({ customPassTypes, routes, loading: false, error: null });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  return {
    ...state,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
