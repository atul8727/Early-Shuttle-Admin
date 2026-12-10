import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeAdminUsersList } from '@/services/adminUsers/adminUsers.mapper';
import { adminUsersService } from '@/services/adminUsers/adminUsers.service';

export function useAdminUsers() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    data: null,
    error: null,
    isForbidden: false,
    settledKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    adminUsersService
      .list({ signal: controller.signal })
      .then((response) =>
        setState({
          data: normalizeAdminUsersList(response),
          error: null,
          isForbidden: false,
          settledKey: reloadKey,
        }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({
            ...current,
            error: getErrorMessage(error),
            isForbidden: Boolean(error?.isForbidden),
            settledKey: reloadKey,
          }));
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const loading = state.settledKey !== reloadKey;

  return {
    data: state.data,
    error: loading ? null : state.error,
    isForbidden: loading ? false : state.isForbidden,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
