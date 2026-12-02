import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Alert } from '@/components/feedback/Alert';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { login } from '@/features/auth/slices/authSlice';
import {
  selectLoginError,
  selectLoginPending,
  selectSessionExpired,
} from '@/features/auth/slices/authSelectors';
import { loginSchema } from '@/features/auth/utils/auth.schemas';

export default function LoginPage() {
  const dispatch = useDispatch();
  const pending = useSelector(selectLoginPending);
  const apiError = useSelector(selectLoginError);
  const sessionExpired = useSelector(selectSessionExpired);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } });

  const onSubmit = async (values) => {
    const result = await dispatch(login(values));
    // On success PublicRoute sees the new auth state and redirects, so only the toast happens here.
    if (login.fulfilled.match(result)) toast.success('Welcome back.');
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight">Sign in</h1>
        <p className="text-muted-foreground">Use your admin account to continue.</p>
      </div>

      {sessionExpired && !apiError && (
        <Alert variant="warning" title="Your session has ended">
          Sign in again to pick up where you left off.
        </Alert>
      )}
      {apiError && (
        <Alert variant="destructive" title="Could not sign in">
          {apiError}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField label="Email address" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="username"
            placeholder="you@company.com"
            {...register('email')}
          />
        </FormField>
        <FormField
          label="Password"
          error={errors.password?.message}
          action={
            <Link
              to="/forgot-password"
              className="text-[0.8125rem] font-semibold text-primary-text hover:underline"
            >
              Forgot password?
            </Link>
          }
        >
          <PasswordInput
            autoComplete="current-password"
            placeholder="Your password"
            {...register('password')}
          />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={pending}>
          {pending ? 'Signing in' : 'Sign in'}
        </Button>
      </form>
    </div>
  );
}
