import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { toast } from 'sonner';
import { Alert } from '@/components/feedback/Alert';
import { FormField } from '@/components/forms/FormField';
import { PasswordInput } from '@/components/forms/PasswordInput';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset';
import { resetPasswordSchema } from '@/features/auth/utils/auth.schemas';
import { useCountdown } from '@/hooks/useCountdown';

const RESEND_SECONDS = 120;

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { secondsLeft, start } = useCountdown();
  const { pending, error, sendOtp, savePassword } = usePasswordReset();

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      identifier: searchParams.get('identifier') ?? '',
      otp: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async ({ identifier, otp, password }) => {
    const saved = await savePassword({ identifier, otp, password });
    if (!saved) return;
    toast.success('Password updated. Sign in with your new password.');
    navigate('/login', { replace: true });
  };

  const resend = async () => {
    if (!(await trigger('identifier'))) return;
    if (await sendOtp(getValues('identifier'))) {
      toast.success('A new code is on its way.');
      start(RESEND_SECONDS);
    }
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="space-y-6">
      <Link
        to="/forgot-password"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Use a different email
      </Link>
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight">Set a new password</h1>
        <p className="text-muted-foreground">
          Enter the code from your email and choose a new password.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" title="Could not update the password">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField label="Email address" error={errors.identifier?.message}>
          <Input type="email" autoComplete="email" {...register('identifier')} />
        </FormField>
        <FormField
          label="6-digit code"
          error={errors.otp?.message}
          action={
            <button
              type="button"
              onClick={resend}
              disabled={secondsLeft > 0 || pending}
              className="text-[0.8125rem] font-semibold text-primary-text hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              {secondsLeft > 0 ? `Resend in ${formatTime(secondsLeft)}` : 'Resend code'}
            </button>
          }
        >
          <Input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            placeholder="000000"
            className="tracking-[0.4em]"
            {...register('otp')}
          />
        </FormField>
        <FormField
          label="New password"
          error={errors.password?.message}
          hint="At least 8 characters with upper and lower case, a number and a special character."
        >
          <PasswordInput autoComplete="new-password" {...register('password')} />
        </FormField>
        <FormField label="Confirm new password" error={errors.confirmPassword?.message}>
          <PasswordInput autoComplete="new-password" {...register('confirmPassword')} />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={pending}>
          Update password
        </Button>
      </form>
    </div>
  );
}
