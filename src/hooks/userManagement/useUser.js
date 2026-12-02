import { useCallback, useEffect, useState } from 'react';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeUserDetail } from '@/services/userManagement/userManagement.mapper';
import { userManagementService } from '@/services/userManagement/userManagement.service';

export function useUser(userId) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [reloadKey, setReloadKey] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    userManagementService
      .get(userId, { signal: controller.signal })
      .then((response) => setState({ data: normalizeUserDetail(response), loading: false, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted) setState({ data: null, loading: false, error: getErrorMessage(error) });
      });
    return () => controller.abort();
  }, [userId, reloadKey]);
  return { ...state, refresh: useCallback(() => setReloadKey((key) => key + 1), []) };
}
