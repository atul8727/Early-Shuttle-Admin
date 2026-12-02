import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { Alert } from '@/components/feedback/Alert';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { usePasswordReset } from '@/features/auth/hooks/usePasswordReset';
import { forgotPasswordSchema } from '@/features/auth/utils/auth.schemas';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const { pending, error, sendOtp } = usePasswordReset();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema), defaultValues: { identifier: '' } });

  const onSubmit = async ({ identifier }) => {
    const sent = await sendOtp(identifier);
    if (!sent) return;
    toast.success('Code sent. Check your email.');
    navigate(`/reset-password?identifier=${encodeURIComponent(identifier)}`);
  };

  return (
    <div className="space-y-6">
      <Link
        to="/login"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to sign in
      </Link>
      <div className="space-y-1.5">
        <h1 className="font-display text-3xl font-bold tracking-tight">Forgot password</h1>
        <p className="text-muted-foreground">
          Enter your admin email and we will send you a 6-digit code.
        </p>
      </div>

      {error && (
        <Alert variant="destructive" title="Could not send the code">
          {error}
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <FormField label="Email address" error={errors.identifier?.message}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            {...register('identifier')}
          />
        </FormField>
        <Button type="submit" size="lg" className="w-full" loading={pending}>
          Send code
        </Button>
      </form>
    </div>
  );
}
