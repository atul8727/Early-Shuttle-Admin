import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  Clock,
  Compass,
  Hash,
  MapPin,
  Navigation,
  Plus,
  Route as RouteIcon,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import {
  buildCreateRoutePayload,
  buildEditRoutePayload,
  createRouteSchema,
  editRouteSchema,
} from '@/utils/routeManagement/routeManagement.schemas';

const MAX_STOPS = 40;
const EMPTY_STOP = { id: '', name: '', latitude: '', longitude: '' };

function StopFieldsCard({ title, namePrefix, register, fieldErrors, onRemove }) {
  return (
    <div className="relative rounded-card border border-border bg-muted/25 p-4">
      <input type="hidden" {...register(`${namePrefix}.id`)} />
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${title}`}
          className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-destructive text-destructive-foreground transition-colors hover:bg-destructive/85"
        >
          <X className="size-3.5 stroke-[2.5]" />
        </button>
      ) : null}

      <p className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
        <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
        {title}
      </p>

      <div className="space-y-3">
        <FormField error={fieldErrors?.name?.message}>
          <Input
            icon={MapPin}
            placeholder="Enter stop name"
            {...register(`${namePrefix}.name`)}
          />
        </FormField>

        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Latitude" error={fieldErrors?.latitude?.message}>
            <Input
              icon={Compass}
              type="number"
              step="any"
              placeholder="Latitude"
              {...register(`${namePrefix}.latitude`)}
            />
          </FormField>
          <FormField label="Longitude" error={fieldErrors?.longitude?.message}>
            <Input
              icon={Compass}
              type="number"
              step="any"
              placeholder="Longitude"
              {...register(`${namePrefix}.longitude`)}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}

export function RouteForm({ mode = 'create', route, metadata, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const routeTypes = metadata?.routeTypeEnum ?? ['ALL', 'B2C', 'B2B'];
  const organizations = metadata?.organizations ?? [];
  const defaultRouteType = routeTypes.includes('B2C') ? 'B2C' : (routeTypes[0] ?? 'B2C');

  const [removeIndex, setRemoveIndex] = useState(null);

  const form = useForm({
    resolver: zodResolver(editing ? editRouteSchema : createRouteSchema),
    defaultValues: {
      route_type: defaultRouteType,
      route_code: metadata?.nextRouteCode ?? '',
      distance: '',
      estimated_duration_minutes: '',
      organization_id: '',
      start_route: { ...EMPTY_STOP },
      end_route: { ...EMPTY_STOP },
      stops: [{ ...EMPTY_STOP }],
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    control,
    formState: { errors },
  } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'stops',
  });

  useEffect(() => {
    if (!editing && metadata?.nextRouteCode !== null && metadata?.nextRouteCode !== undefined) {
      setValue('route_code', metadata.nextRouteCode, { shouldValidate: false });
    }
  }, [editing, metadata?.nextRouteCode, setValue]);

  useEffect(() => {
    if (editing && route) {
      const durationMinutes =
        route.estimatedDuration !== null && route.estimatedDuration !== undefined
          ? Number((route.estimatedDuration / 60).toFixed(2))
          : '';
      reset({
        route_type:
          route.routeType && route.routeType !== 'N/A' ? route.routeType : defaultRouteType,
        route_code: route.routeCode ?? '',
        distance: route.distance ?? '',
        estimated_duration_minutes: durationMinutes,
        organization_id: route.organizationId ?? '',
        start_route: route.startRoute ?? { ...EMPTY_STOP },
        end_route: route.endRoute ?? { ...EMPTY_STOP },
        stops:
          route.intermediateStops?.length > 0
            ? route.intermediateStops
            : [{ ...EMPTY_STOP }],
      });
    }
  }, [defaultRouteType, editing, reset, route]);

  const routeType = useWatch({ control, name: 'route_type' });
  const organizationId = useWatch({ control, name: 'organization_id' });
  const watchedStops = useWatch({ control, name: 'stops' });

  const handleFormSubmit = (values) => {
    const buildPayload = editing ? buildEditRoutePayload : buildCreateRoutePayload;
    onSubmit(buildPayload(values));
  };

  const confirmRemoveStop = () => {
    if (removeIndex === null) return;
    remove(removeIndex);
    setRemoveIndex(null);
  };

  const removingStopName = removeIndex !== null ? watchedStops?.[removeIndex]?.name?.trim() : '';

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} noValidate className="space-y-5">
      <Card>
        <CardContent className="p-5 sm:p-6">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <FormField label="Type" required error={errors.route_type?.message}>
              <Select
                value={routeType}
                onValueChange={(value) => {
                  setValue('route_type', value, { shouldValidate: true });
                  if (value !== 'B2B') setValue('organization_id', '');
                }}
              >
                <SelectTrigger icon={RouteIcon}>
                  <SelectValue placeholder="Select route type" />
                </SelectTrigger>
                <SelectContent>
                  {routeTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Distance" required error={errors.distance?.message}>
              <Input
                icon={Navigation}
                suffix="KM"
                type="number"
                step="any"
                min="0"
                placeholder="Enter distance"
                {...register('distance')}
              />
            </FormField>

            <FormField
              label="Estimated Time"
              required
              error={errors.estimated_duration_minutes?.message}
            >
              <Input
                icon={Clock}
                suffix="Min"
                type="number"
                step="any"
                min="0"
                placeholder="Enter estimated time"
                {...register('estimated_duration_minutes')}
              />
            </FormField>

            <FormField label="Route Code" required error={errors.route_code?.message}>
              <Input
                icon={Hash}
                type="number"
                min="1"
                placeholder="Enter route code"
                {...register('route_code')}
              />
            </FormField>

            {routeType === 'B2B' ? (
              <FormField
                label="Organization"
                error={errors.organization_id?.message}
                className="md:col-span-2 xl:col-span-2"
              >
                {organizations.length > 0 ? (
                  <Select
                    value={organizationId || undefined}
                    onValueChange={(value) =>
                      setValue('organization_id', value, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger icon={Building2}>
                      <SelectValue placeholder="Select organization" />
                    </SelectTrigger>
                    <SelectContent>
                      {organizations.map((org) => (
                        <SelectItem key={org.id} value={String(org.id)}>
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    icon={Building2}
                    placeholder="Enter organization ID (optional)"
                    {...register('organization_id')}
                  />
                )}
              </FormField>
            ) : null}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 p-5 sm:p-6 md:grid-cols-2">
          <StopFieldsCard
            title="First Stop"
            namePrefix="start_route"
            register={register}
            fieldErrors={errors.start_route}
          />
          <StopFieldsCard
            title="Last Stop"
            namePrefix="end_route"
            register={register}
            fieldErrors={errors.end_route}
          />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold text-foreground">
              Intermediate Stops
            </h2>
            <span className="text-xs font-medium text-muted-foreground">
              {fields.length} / {MAX_STOPS} stops
            </span>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {fields.map((field, index) => (
              <StopFieldsCard
                key={field.id}
                title={`Stop-${index + 1}`}
                namePrefix={`stops.${index}`}
                register={register}
                fieldErrors={errors.stops?.[index]}
                onRemove={fields.length > 1 ? () => setRemoveIndex(index) : undefined}
              />
            ))}
          </div>

          {errors.stops?.message ? (
            <p role="alert" className="text-[0.8125rem] font-medium text-destructive">
              {errors.stops.message}
            </p>
          ) : null}

          <div>
            <Button
              type="button"
              variant="primary"
              disabled={fields.length >= MAX_STOPS}
              onClick={() => append({ ...EMPTY_STOP })}
            >
              <Plus />
              Add More
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button type="submit" loading={submitting} className="min-w-36 font-bold">
          {editing ? 'Save changes' : 'Create Route'}
        </Button>
      </div>

      <ConfirmAlertDialog
        open={removeIndex !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveIndex(null);
        }}
        tone="destructive"
        icon={XCircle}
        details={
          removingStopName
            ? [{ label: `Stop-${(removeIndex ?? 0) + 1}`, value: removingStopName }]
            : []
        }
        title="Remove Stops"
        description="Are you sure you want to remove this stop?"
        confirmLabel="Confirm"
        cancelLabel="Cancel"
        onConfirm={confirmRemoveStop}
      />
    </form>
  );
}
