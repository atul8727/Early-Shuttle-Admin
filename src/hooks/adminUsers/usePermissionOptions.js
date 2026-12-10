import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizePermissionOptions } from '@/services/adminUsers/adminUsers.mapper';
import { adminUsersService } from '@/services/adminUsers/adminUsers.service';

export function usePermissionOptions() {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    data: null,
    error: null,
    settledKey: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    adminUsersService
      .permissions({ signal: controller.signal })
      .then((response) =>
        setState({
          data: normalizePermissionOptions(response),
          error: null,
          settledKey: reloadKey,
        }),
      )
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({
            ...current,
            error: getErrorMessage(error),
            settledKey: reloadKey,
          }));
        }
      });

    return () => controller.abort();
  }, [reloadKey]);

  const loading = state.settledKey !== reloadKey;

  return {
    data: state.data ?? [],
    error: loading ? null : state.error,
    loading,
    refresh: useCallback(() => setReloadKey((key) => key + 1), []),
  };
}
