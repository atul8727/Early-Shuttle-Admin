import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { AlertCircle, CheckCircle2, Gift, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Can } from '@/components/common/Can';
import { FormField } from '@/components/forms/FormField';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { Input } from '@/components/ui/Input';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { formatNumber } from '@/lib/format';
import { normalizeManualFreeRideResponse } from '@/services/bulkBooking/bulkBooking.mapper';
import { bulkBookingService } from '@/services/bulkBooking/bulkBooking.service';
import {
  buildManualFreeRidePayload,
  manualFreeRideSchema,
} from '@/utils/bulkBooking/bulkBooking.schemas';

function resolveManualErrorMessage(error) {
  if (typeof error?.data?.message === 'string' && error.data.message.trim()) {
    return error.data.message;
  }
  if (error?.isForbidden && error?.message) {
    return error.message;
  }
  if (error?.isNetworkError && error?.message) {
    return error.message;
  }
  return 'Unable to assign free rides.';
}

export function ManualFreeRidePanel() {
  const todayIso = format(new Date(), 'yyyy-MM-dd');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [manualResult, setManualResult] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(manualFreeRideSchema),
    defaultValues: {
      phone_number: '',
      quantity: 1,
      expires_at: '',
      reason: '',
    },
  });

  const handleClear = () => {
    reset({
      phone_number: '',
      quantity: 1,
      expires_at: '',
      reason: '',
    });
    setSubmitError('');
    setManualResult(null);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = buildManualFreeRidePayload(values);
      const response = await bulkBookingService.assignFreeRidesManual(payload);
      const normalized = normalizeManualFreeRideResponse(response);
      setManualResult(normalized);
      toast.success(normalized.message);
      reset({
        phone_number: '',
        quantity: 1,
        expires_at: '',
        reason: '',
      });
    } catch (error) {
      const message = resolveManualErrorMessage(error);
      setSubmitError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Gift className="size-4" />
          </span>
          <div>
            <CardTitle>Assign Free Rides</CardTitle>
            <CardDescription>
              Assign free rides directly to a registered user using their phone number.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Phone Number"
                required
                error={errors.phone_number?.message}
              >
                <Input
                  type="text"
                  placeholder="Enter registered phone number"
                  disabled={submitting}
                  {...register('phone_number')}
                />
              </FormField>

              <FormField
                label="Quantity"
                required
                error={errors.quantity?.message}
              >
                <Input
                  type="number"
                  min={1}
                  step={1}
                  disabled={submitting}
                  {...register('quantity')}
                />
              </FormField>

              <FormField
                label="Expiry Date (Optional)"
                hint="Leave blank for no expiry."
                error={errors.expires_at?.message}
              >
                <Input
                  type="date"
                  min={todayIso}
                  disabled={submitting}
                  {...register('expires_at')}
                />
              </FormField>

              <FormField
                label="Reason (Optional)"
                error={errors.reason?.message}
              >
                <Input
                  type="text"
                  placeholder="e.g. Admin bonus"
                  disabled={submitting}
                  {...register('reason')}
                />
              </FormField>
            </div>

            {submitError ? (
              <div className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Can permission={PERMISSIONS.FREE_RIDE_ASSIGN}>
                <Button type="submit" variant="primary" loading={submitting}>
                  <Gift />
                  {submitting ? 'Assigning...' : 'Assign Free Rides'}
                </Button>
              </Can>
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                disabled={submitting}
              >
                <RotateCcw />
                Clear
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {manualResult ? (
        <Card className="border-success/35 bg-success/5">
          <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-success/15 text-success">
                <CheckCircle2 className="size-4" />
              </span>
              <div>
                <CardTitle>Assignment Summary</CardTitle>
                <CardDescription>{manualResult.message}</CardDescription>
              </div>
            </div>

            {manualResult.status ? (
              <Badge
                variant={
                  manualResult.status.toUpperCase() === 'SUCCESS' ? 'success' : 'neutral'
                }
              >
                {manualResult.status}
              </Badge>
            ) : null}
          </CardHeader>

          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  User Name
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.name || 'N/A'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Phone Number
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.phoneNumber || 'N/A'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Quantity Assigned
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.quantity !== null ? formatNumber(manualResult.quantity) : 'N/A'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Total Rides Assigned
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.totalRidesAssigned !== null
                    ? formatNumber(manualResult.totalRidesAssigned)
                    : 'N/A'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Expires At
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.expiresAt || 'No Expiry'}
                </p>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Assignment ID
                </p>
                <div className="mt-1">
                  {manualResult.assignmentId ? (
                    <CopyableText
                      value={manualResult.assignmentId}
                      maxLength={14}
                      label="Assignment ID"
                    />
                  ) : (
                    <span className="font-semibold text-foreground">N/A</span>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
