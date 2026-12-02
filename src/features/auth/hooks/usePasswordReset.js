import { useCallback, useState } from 'react';
import { authService } from '@/features/auth/services/auth.service';
import { getErrorMessage } from '@/services/api/apiError';

/**
 * Wraps the two password-reset calls with pending/error state so pages stay presentational.
 * Both functions resolve `true` on success and `false` on failure (the message is in `error`).
 */
export function usePasswordReset() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(null);

  const run = useCallback(async (call) => {
    setPending(true);
    setError(null);
    try {
      await call();
      return true;
    } catch (err) {
      setError(getErrorMessage(err));
      return false;
    } finally {
      setPending(false);
    }
  }, []);

  const sendOtp = useCallback(
    (identifier) => run(() => authService.sendResetOtp({ identifier })),
    [run],
  );
  const savePassword = useCallback((values) => run(() => authService.savePassword(values)), [run]);
  const clearError = useCallback(() => setError(null), []);

  return { pending, error, sendOtp, savePassword, clearError };
}
