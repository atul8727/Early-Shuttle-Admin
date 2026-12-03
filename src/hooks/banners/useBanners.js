import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeBannerList } from '@/services/banners/banners.mapper';
import { bannersService } from '@/services/banners/banners.service';

export function useBanners() {
  const [state, setState] = useState({ data: [], loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    bannersService
      .list({ signal: controller.signal })
      .then((response) =>
        setState({ data: normalizeBannerList(response), loading: false, error: null }),
      )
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
