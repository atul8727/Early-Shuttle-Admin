import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { Calendar, Hash, TicketCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/forms/FormField';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { getErrorMessage } from '@/services/api/apiError';
import { passesService } from '@/services/passes/passes.service';
import {
  buildUpdatePurchasedPassPayload,
  updatePurchasedPassSchema,
} from '@/utils/passes/passes.schemas';

function toDateInputValue(value) {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    const match = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
    return match ? match[1] : '';
  }
  return format(parsed, 'yyyy-MM-dd');
}

export function PurchasedPassEditDialog({
  open,
  onOpenChange,
  purchasedPass,
  onSuccess,
}) {
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    register,
    setValue,
    reset,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(updatePurchasedPassSchema),
    defaultValues: {
      valid_until: toDateInputValue(purchasedPass?.validUntil || purchasedPass?.expiresAt),
      rides_remaining:
        purchasedPass?.ridesRemaining !== undefined && purchasedPass?.ridesRemaining !== null
          ? String(purchasedPass.ridesRemaining)
          : '0',
      auto_renewal_enabled: Boolean(purchasedPass?.autoRenewalEnabled),
    },
  });

  useEffect(() => {
    if (open && purchasedPass) {
      reset({
        valid_until: toDateInputValue(purchasedPass.validUntil || purchasedPass.expiresAt),
        rides_remaining:
          purchasedPass.ridesRemaining !== undefined && purchasedPass.ridesRemaining !== null
            ? String(purchasedPass.ridesRemaining)
            : '0',
        auto_renewal_enabled: Boolean(purchasedPass.autoRenewalEnabled),
      });
    }
  }, [open, purchasedPass, reset]);

  const autoRenewalEnabled = Boolean(useWatch({ control, name: 'auto_renewal_enabled' }));

  const onSubmit = async (values) => {
    if (!purchasedPass?.id) return;
    setSubmitting(true);
    try {
      const payload = buildUpdatePurchasedPassPayload(values);
      const response = await passesService.updatePurchased(purchasedPass.id, payload);
      toast.success(response?.message || 'Purchased pass updated successfully.');
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
    >
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <TicketCheck className="size-4" />
            </span>
            <div>
              <DialogTitle>Edit Purchased Pass</DialogTitle>
              <DialogDescription>
                Update pass validity date, remaining rides, and auto-renewal status.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {purchasedPass ? (
          <div className="rounded-control border border-border bg-muted/30 p-3.5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-foreground">
                Pass #{purchasedPass.userPassNumber} · {purchasedPass.user?.name || 'N/A'}
              </p>
              <Badge variant="neutral">{purchasedPass.pass?.duration || 'N/A'}</Badge>
            </div>
            <p className="mt-1 text-muted-foreground">
              {purchasedPass.pass?.name || 'Pass'}
              {purchasedPass.user?.phoneNumber ? ` · ${purchasedPass.user.phoneNumber}` : ''}
            </p>
          </div>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField
            label="Valid Until"
            required
            hint="Pass expires at 11:59 PM IST on the selected date."
            error={errors.valid_until?.message}
          >
            <Input
              icon={Calendar}
              iconClassName="text-primary"
              type="date"
              disabled={submitting}
              {...register('valid_until')}
            />
          </FormField>

          <FormField
            label="Remaining Rides"
            required
            error={errors.rides_remaining?.message}
          >
            <Input
              icon={Hash}
              iconClassName="text-primary"
              type="number"
              min={0}
              step={1}
              placeholder="Enter remaining rides"
              disabled={submitting}
              {...register('rides_remaining')}
            />
          </FormField>

          <div className="flex items-center justify-between gap-4 rounded-control border border-border bg-muted/20 px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Auto Renewal Enabled</p>
              <p className="text-xs text-muted-foreground">
                Automatically renew this pass upon expiry.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Badge variant={autoRenewalEnabled ? 'success' : 'neutral'}>
                {autoRenewalEnabled ? 'ON' : 'OFF'}
              </Badge>
              <Switch
                checked={autoRenewalEnabled}
                onCheckedChange={(checked) =>
                  setValue('auto_renewal_enabled', Boolean(checked), {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
                disabled={submitting}
                aria-label="Auto renewal enabled"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting ? 'Updating...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
