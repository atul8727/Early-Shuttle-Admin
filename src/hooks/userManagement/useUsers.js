import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeUserList } from '@/services/userManagement/userManagement.mapper';
import { userManagementService } from '@/services/userManagement/userManagement.service';

export function useUsers(query) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    userManagementService
      .list(query, { signal: controller.signal })
      .then((response) => setState({ data: normalizeUserList(response), loading: false, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((current) => ({ ...current, loading: false, error: getErrorMessage(error) }));
        }
      });
    return () => controller.abort();
  }, [query, reloadKey]);

  return { ...state, refresh: useCallback(() => setReloadKey((key) => key + 1), []) };
}
