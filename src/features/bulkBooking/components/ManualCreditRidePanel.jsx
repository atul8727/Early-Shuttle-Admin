import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, CheckCircle2, Coins, RotateCcw } from 'lucide-react';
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
import { normalizeManualCreditRideResponse } from '@/services/bulkBooking/bulkBooking.mapper';
import { bulkBookingService } from '@/services/bulkBooking/bulkBooking.service';
import {
  buildManualCreditRidePayload,
  manualCreditRideSchema,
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
  if (error?.status >= 200 && error?.status < 300) {
    return 'Credit ride assignment failed.';
  }
  return 'Unable to create credit ride.';
}

export function ManualCreditRidePanel() {
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [manualResult, setManualResult] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(manualCreditRideSchema),
    defaultValues: {
      user_phone: '',
      booking_id: '',
    },
  });

  const handleClear = () => {
    reset({
      user_phone: '',
      booking_id: '',
    });
    setSubmitError('');
    setManualResult(null);
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    setSubmitError('');
    try {
      const payload = buildManualCreditRidePayload(values);
      const response = await bulkBookingService.giveCreditRideManual(payload);
      const normalized = normalizeManualCreditRideResponse(response);
      setManualResult(normalized);
      toast.success(normalized.message);
      reset({
        user_phone: '',
        booking_id: '',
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
            <Coins className="size-4" />
          </span>
          <div>
            <CardTitle>Give Credit Ride</CardTitle>
            <CardDescription>Enter the employee phone number and booking ID.</CardDescription>
          </div>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="Employee Phone Number"
                required
                error={errors.user_phone?.message}
              >
                <Input
                  type="text"
                  placeholder="Enter employee phone"
                  disabled={submitting}
                  {...register('user_phone')}
                />
              </FormField>

              <FormField
                label="Booking ID"
                required
                error={errors.booking_id?.message}
              >
                <Input
                  type="text"
                  placeholder="Enter booking ID"
                  disabled={submitting}
                  {...register('booking_id')}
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
              <Can permission={PERMISSIONS.CREDIT_RIDE_ASSIGN}>
                <Button type="submit" variant="primary" loading={submitting}>
                  <Coins />
                  {submitting ? 'Assigning...' : 'Give Credit Ride'}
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
                <CardTitle>Credit Ride Assigned</CardTitle>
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
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Booking ID
                </p>
                <div className="mt-1">
                  {manualResult.bookingId ? (
                    <CopyableText
                      value={manualResult.bookingId}
                      maxLength={14}
                      label="Booking ID"
                    />
                  ) : (
                    <span className="font-semibold text-foreground">N/A</span>
                  )}
                </div>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Ride ID
                </p>
                <div className="mt-1">
                  {manualResult.rideId ? (
                    <CopyableText value={manualResult.rideId} maxLength={14} label="Ride ID" />
                  ) : (
                    <span className="font-semibold text-foreground">N/A</span>
                  )}
                </div>
              </div>

              <div className="rounded-control border border-border bg-card p-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Valid Until
                </p>
                <p className="mt-1 font-semibold text-foreground">
                  {manualResult.validUntil || '7 days'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
