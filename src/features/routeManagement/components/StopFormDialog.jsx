import { zodResolver } from '@hookform/resolvers/zod';
import { AlertCircle, Compass, MapPin, Navigation } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import {
  STOP_TYPE_OPTIONS,
  getStopTypeLabel,
} from '@/config/routeManagement/routeManagement.config';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeStopItem } from '@/services/routeManagement/routeManagement.mapper';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';
import {
  buildCreateStopPayload,
  buildUpdateStopPayload,
  createStopSchema,
  editStopSchema,
} from '@/utils/routeManagement/routeManagement.schemas';

function extractExistingStopFrom409(error) {
  const raw =
    error?.data?.data?.stop ??
    error?.data?.data?.existing_stop ??
    error?.data?.data ??
    error?.data?.stop ??
    null;

  if (!raw || typeof raw !== 'object' || !raw.id) return null;
  return normalizeStopItem(raw);
}

export function StopFormDialog({
  open,
  onOpenChange,
  mode = 'create',
  stop = null,
  initialName = '',
  onSuccess,
  onDuplicateStop,
}) {
  const editing = mode === 'edit' && Boolean(stop?.id);
  const [submitting, setSubmitting] = useState(false);
  const [duplicateInfo, setDuplicateInfo] = useState(null);
  const [pendingPayload, setPendingPayload] = useState(null);

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editing ? editStopSchema : createStopSchema),
    defaultValues: {
      name: editing ? (stop?.name ?? '') : initialName,
      stop_type: editing ? (stop?.stopType ?? '') : '',
      latitude:
        editing && stop?.latitude !== null && stop?.latitude !== undefined
          ? String(stop.latitude)
          : '',
      longitude:
        editing && stop?.longitude !== null && stop?.longitude !== undefined
          ? String(stop.longitude)
          : '',
      landmark: editing ? (stop?.landmark ?? '') : '',
      zone: editing ? (stop?.zone ?? '') : '',
    },
  });

  const selectedStopType = useWatch({ control, name: 'stop_type' });

  const executeSave = async (payload) => {
    setSubmitting(true);
    setDuplicateInfo(null);
    try {
      if (editing) {
        const response = await stopManagementService.update(stop.id, payload);
        const rawData = response?.data ?? {};
        const affectedRoutes = Number(rawData.affected_routes);
        const toastMsg =
          Number.isFinite(affectedRoutes) && affectedRoutes > 0
            ? `Stop updated (${affectedRoutes} affected ${affectedRoutes === 1 ? 'route' : 'routes'}).`
            : response?.message || 'Stop updated.';
        toast.success(toastMsg);
        setPendingPayload(null);
        onOpenChange(false);
        onSuccess?.(normalizeStopItem(rawData));
      } else {
        const response = await stopManagementService.create(payload);
        toast.success(response?.message || 'Stop created');
        onOpenChange(false);
        onSuccess?.(normalizeStopItem(response?.data));
      }
    } catch (error) {
      setPendingPayload(null);
      if (error?.status === 409) {
        const existingStop = extractExistingStopFrom409(error);
        const msg = getErrorMessage(error, 'A stop already exists at this name or location.');
        toast.error(
          existingStop?.name ? `${msg} (Existing: ${existingStop.name})` : msg,
        );
        if (existingStop && onDuplicateStop) {
          onOpenChange(false);
          onDuplicateStop(existingStop, msg);
          return;
        }
        setDuplicateInfo({ message: msg, existingStop });
        return;
      }
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const onSubmit = async (values) => {
    if (editing) {
      const payload = buildUpdateStopPayload(values, stop);
      if (Object.keys(payload).length === 0) {
        toast.info('No changes detected.');
        return;
      }
      if ((stop?.routesCount ?? 0) > 0) {
        setPendingPayload(payload);
        return;
      }
      await executeSave(payload);
      return;
    }

    const payload = buildCreateStopPayload(values);
    await executeSave(payload);
  };

  const typeChangedInPending = Boolean(pendingPayload?.stop_type);
  const routesCount = stop?.routesCount ?? 0;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(next) => {
          if (!submitting && !pendingPayload) onOpenChange(next);
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Stop' : 'Create New Stop'}</DialogTitle>
            <DialogDescription>
              {editing
                ? 'Update stop name, type, landmark, zone, or coordinates.'
                : 'Add a reusable stop to assign across shuttle routes.'}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <FormField label="Stop Name" required error={errors.name?.message}>
              <Input
                icon={MapPin}
                placeholder="Enter stop name"
                disabled={submitting}
                {...register('name')}
              />
            </FormField>

            <FormField label="Stop Type" required={!editing} error={errors.stop_type?.message}>
              <div
                role="radiogroup"
                aria-label="Stop Type"
                className="grid grid-cols-2 gap-2.5"
              >
                {STOP_TYPE_OPTIONS.map((option) => {
                  const isSelected = selectedStopType === option.value;
                  return (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      disabled={submitting}
                      onClick={() =>
                        setValue('stop_type', option.value, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      className={cn(
                        'flex h-10 items-center justify-center gap-2 rounded-control border px-3 text-sm font-semibold transition-colors',
                        isSelected
                          ? 'border-primary bg-primary-soft text-primary-text'
                          : 'border-input bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground',
                        submitting && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <span
                        className={cn(
                          'size-2.5 rounded-full border transition-colors',
                          isSelected
                            ? 'border-primary bg-primary'
                            : 'border-muted-foreground/50 bg-transparent',
                        )}
                      />
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </FormField>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Latitude" required error={errors.latitude?.message}>
                <Input
                  icon={Compass}
                  type="number"
                  step="any"
                  placeholder="-90 to 90"
                  disabled={submitting}
                  {...register('latitude')}
                />
              </FormField>

              <FormField label="Longitude" required error={errors.longitude?.message}>
                <Input
                  icon={Compass}
                  type="number"
                  step="any"
                  placeholder="-180 to 180"
                  disabled={submitting}
                  {...register('longitude')}
                />
              </FormField>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Landmark (Optional)" error={errors.landmark?.message}>
                <Input
                  icon={Navigation}
                  placeholder="Enter landmark"
                  disabled={submitting}
                  {...register('landmark')}
                />
              </FormField>

              <FormField label="Zone (Optional)" error={errors.zone?.message}>
                <Input
                  placeholder="Enter zone"
                  disabled={submitting}
                  {...register('zone')}
                />
              </FormField>
            </div>

            {duplicateInfo ? (
              <div className="rounded-control border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                <div className="flex items-start gap-2">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <div className="space-y-1">
                    <p className="font-semibold">{duplicateInfo.message}</p>
                    {duplicateInfo.existingStop ? (
                      <p>
                        Existing stop: <strong>{duplicateInfo.existingStop.name}</strong>
                        {duplicateInfo.existingStop.stopType
                          ? ` (${getStopTypeLabel(duplicateInfo.existingStop.stopType)})`
                          : ''}
                        {duplicateInfo.existingStop.landmark
                          ? ` · ${duplicateInfo.existingStop.landmark}`
                          : ''}
                        {duplicateInfo.existingStop.latitude !== null &&
                        duplicateInfo.existingStop.longitude !== null
                          ? ` (${duplicateInfo.existingStop.latitude}, ${duplicateInfo.existingStop.longitude})`
                          : ''}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : null}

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
                {submitting
                  ? editing
                    ? 'Updating...'
                    : 'Creating...'
                  : editing
                    ? 'Save Changes'
                    : 'Create Stop'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmAlertDialog
        open={Boolean(pendingPayload)}
        onOpenChange={(next) => {
          if (!next && !submitting) setPendingPayload(null);
        }}
        tone="warning"
        loading={submitting}
        details={[
          { label: 'Stop', value: stop?.name || 'N/A' },
          { label: 'Routes Affected', value: `${routesCount} route(s)` },
          ...(typeChangedInPending
            ? [
                {
                  label: 'New Type',
                  value: getStopTypeLabel(pendingPayload.stop_type),
                },
              ]
            : []),
        ]}
        title={typeChangedInPending ? 'Change type of stop used in' : 'Update stop used in'}
        highlightText={`${routesCount} ${routesCount === 1 ? 'route' : 'routes'}?`}
        description={
          typeChangedInPending
            ? `This stop is used in ${routesCount} ${routesCount === 1 ? 'route' : 'routes'}. Changing its type may affect them.`
            : 'This stop is currently assigned to active or existing routes. Saving changes will update it across all linked routes.'
        }
        confirmLabel="Confirm Update"
        cancelLabel="Cancel"
        onConfirm={() => {
          if (pendingPayload) executeSave(pendingPayload);
        }}
      />
    </>
  );
}
