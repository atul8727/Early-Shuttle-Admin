import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Building2,
  Clock,
  GripVertical,
  Hash,
  Info,
  Navigation,
  Plus,
  Route as RouteIcon,
  X,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { SearchableSelect } from '@/components/forms/SearchableSelect';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { StopPicker } from '@/features/routeManagement/components/StopPicker';
import { cn } from '@/lib/utils';
import {
  buildCreateRoutePayload,
  buildEditRoutePayload,
  createRouteSchema,
  editRouteSchema,
  getRouteStopIds,
} from '@/utils/routeManagement/routeManagement.schemas';

const MAX_STOPS = 40;
const EMPTY_STOP_SLOT = {
  id: '',
  name: '',
  stopType: '',
  landmark: '',
  zone: '',
  latitude: '',
  longitude: '',
};

function toStopSlot(stop) {
  if (!stop?.id) return { ...EMPTY_STOP_SLOT };
  return {
    id: stop.id,
    name: stop.name ?? '',
    stopType: stop.stopType ?? '',
    landmark: stop.landmark ?? '',
    zone: stop.zone ?? '',
    latitude: stop.latitude ?? '',
    longitude: stop.longitude ?? '',
  };
}

function SortableStopCard({
  fieldKey,
  title,
  control,
  name,
  error,
  disabledStopIds,
  onRemove,
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: fieldKey });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'relative rounded-card border border-border bg-muted/25 p-4 transition-colors',
        isDragging && 'z-20 border-primary bg-card opacity-90',
      )}
    >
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

      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-display text-sm font-semibold text-foreground">
          <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
          {title}
        </p>

        <button
          type="button"
          aria-label={`Drag to reorder ${title}`}
          title="Drag to reorder"
          className="cursor-grab touch-none rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
      </div>

      <Controller
        control={control}
        name={name}
        render={({ field }) => (
          <FormField error={error}>
            <StopPicker
              value={field.value}
              onChange={field.onChange}
              placeholder="Search and select stop"
              error={error}
              disabledStopIds={disabledStopIds}
            />
          </FormField>
        )}
      />
    </div>
  );
}

export function RouteForm({ mode = 'create', route, metadata, onSubmit, submitting }) {
  const editing = mode === 'edit';
  const routeTypes = metadata?.routeTypeEnum ?? ['ALL', 'B2C', 'B2B'];
  const organizations = metadata?.organizations ?? [];
  const defaultRouteType = routeTypes.includes('B2C') ? 'B2C' : (routeTypes[0] ?? 'B2C');

  const [removeIndex, setRemoveIndex] = useState(null);

  const initialStopIds = useMemo(() => {
    if (!editing || !route) return [];
    const startId = route.startRoute?.id;
    const midIds = (route.intermediateStops ?? []).map((s) => s.id).filter(Boolean);
    const endId = route.endRoute?.id;
    return [startId, ...midIds, endId].filter(Boolean);
  }, [editing, route]);

  const form = useForm({
    resolver: zodResolver(editing ? editRouteSchema : createRouteSchema),
    defaultValues: {
      route_type: defaultRouteType,
      route_code: metadata?.nextRouteCode ?? '',
      distance: '',
      estimated_duration_minutes: '',
      description: '',
      organization_id: '',
      start_route: { ...EMPTY_STOP_SLOT },
      end_route: { ...EMPTY_STOP_SLOT },
      stops: [{ ...EMPTY_STOP_SLOT }],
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

  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'stops',
    keyName: 'fieldKey',
  });

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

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
      const mappedIntermediate = (route.intermediateStops ?? []).map(toStopSlot);

      reset({
        route_type:
          route.routeType && route.routeType !== 'N/A' ? route.routeType : defaultRouteType,
        route_code: route.routeCode ?? '',
        distance: route.distance ?? '',
        estimated_duration_minutes: durationMinutes,
        description: route.description ?? '',
        organization_id: route.organizationId ?? '',
        start_route: toStopSlot(route.startRoute),
        end_route: toStopSlot(route.endRoute),
        stops: mappedIntermediate,
      });
    }
  }, [defaultRouteType, editing, reset, route]);

  const routeType = useWatch({ control, name: 'route_type' });
  const organizationId = useWatch({ control, name: 'organization_id' });
  const watchedStart = useWatch({ control, name: 'start_route' });
  const watchedEnd = useWatch({ control, name: 'end_route' });
  const watchedStops = useWatch({ control, name: 'stops' });

  const allSelectedStopIds = useMemo(
    () =>
      [
        watchedStart?.id,
        ...(watchedStops ?? []).map((stop) => stop?.id),
        watchedEnd?.id,
      ].filter(Boolean),
    [watchedEnd?.id, watchedStart?.id, watchedStops],
  );

  const stopsChangedInEdit = useMemo(() => {
    if (!editing) return false;
    const currentIds = getRouteStopIds({
      start_route: watchedStart,
      stops: watchedStops,
      end_route: watchedEnd,
    });
    return (
      currentIds.length !== initialStopIds.length ||
      currentIds.some((id, index) => id !== initialStopIds[index])
    );
  }, [editing, initialStopIds, watchedEnd, watchedStart, watchedStops]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = fields.findIndex((item) => item.fieldKey === active.id);
    const newIndex = fields.findIndex((item) => item.fieldKey === over.id);
    if (oldIndex !== -1 && newIndex !== -1) {
      move(oldIndex, newIndex);
    }
  };

  const handleFormSubmit = (values) => {
    const payload = editing
      ? buildEditRoutePayload(values, initialStopIds)
      : buildCreateRoutePayload(values);
    onSubmit(payload);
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
        <CardContent className="space-y-4 p-5 sm:p-6">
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

            <FormField
              label="Distance (Optional)"
              hint="Auto-calculated if left blank."
              error={errors.distance?.message}
            >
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
                  <SearchableSelect
                    value={organizationId || ''}
                    onValueChange={(value) =>
                      setValue('organization_id', value, { shouldValidate: true })
                    }
                    options={organizations.map((org) => ({
                      value: String(org.id),
                      label: org.name,
                    }))}
                    placeholder="Select organization"
                    searchPlaceholder="Search organization..."
                    emptyText="No matching organizations found."
                    icon={Building2}
                    error={errors.organization_id?.message}
                  />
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

          <FormField
            label="Via"
            required
            hint="Main places this route passes through, e.g. Sector 62, Sector 18, City Centre"
            error={errors.description?.message}
          >
            <Textarea
              rows={2}
              placeholder="e.g. Sector 62, Sector 18, City Centre"
              {...register('description')}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid gap-4 p-5 sm:p-6 md:grid-cols-2">
          <div className="rounded-card border border-border bg-muted/25 p-4">
            <p className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              First Stop
            </p>
            <Controller
              control={control}
              name="start_route"
              render={({ field }) => (
                <FormField error={errors.start_route?.message || errors.start_route?.id?.message}>
                  <StopPicker
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Search and select first stop"
                    error={errors.start_route?.message || errors.start_route?.id?.message}
                    disabledStopIds={allSelectedStopIds}
                  />
                </FormField>
              )}
            />
          </div>

          <div className="rounded-card border border-border bg-muted/25 p-4">
            <p className="mb-3 flex items-center gap-2 font-display text-sm font-semibold text-foreground">
              <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
              Last Stop
            </p>
            <Controller
              control={control}
              name="end_route"
              render={({ field }) => (
                <FormField error={errors.end_route?.message || errors.end_route?.id?.message}>
                  <StopPicker
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Search and select last stop"
                    error={errors.end_route?.message || errors.end_route?.id?.message}
                    disabledStopIds={allSelectedStopIds}
                  />
                </FormField>
              )}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-foreground">
                Intermediate Stops
              </h2>
              <p className="text-xs text-muted-foreground">
                Search existing stops or create new ones. Drag the handle to reorder stops.
              </p>
            </div>
            <span className="text-xs font-medium text-muted-foreground">
              {fields.length} / {MAX_STOPS} stops
            </span>
          </div>

          {stopsChangedInEdit ? (
            <div className="flex items-start gap-2.5 rounded-control border border-info/35 bg-info/10 px-3.5 py-2.5 text-xs text-foreground">
              <Info className="mt-0.5 size-4 shrink-0 text-info" />
              <span>
                Naye stop ki schedule timing nahi hogi, Schedule Master se alag bharni padegi.
              </span>
            </div>
          ) : null}

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={fields.map((item) => item.fieldKey)}
              strategy={rectSortingStrategy}
            >
              <div className="grid gap-4 md:grid-cols-2">
                {fields.map((field, index) => {
                  const stopError =
                    errors.stops?.[index]?.message || errors.stops?.[index]?.id?.message;
                  return (
                    <SortableStopCard
                      key={field.fieldKey}
                      fieldKey={field.fieldKey}
                      title={`Stop-${index + 1}`}
                      control={control}
                      name={`stops.${index}`}
                      error={stopError}
                      disabledStopIds={allSelectedStopIds}
                      onRemove={() => setRemoveIndex(index)}
                    />
                  );
                })}
              </div>
            </SortableContext>
          </DndContext>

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
              onClick={() => append({ ...EMPTY_STOP_SLOT })}
            >
              <Plus />
              Add More
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" loading={submitting}>
          {submitting
            ? editing
              ? 'Saving...'
              : 'Creating...'
            : editing
              ? 'Save changes'
              : 'Create Route'}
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
            ? [
                {
                  label: 'Stop',
                  value: `${removingStopName} (Stop-${(removeIndex ?? 0) + 1})`,
                },
              ]
            : undefined
        }
        title="Are you sure you want to"
        highlightText="Remove Stops?"
        description="This will remove the stop from the route list."
        confirmLabel="Remove"
        cancelLabel="Cancel"
        onConfirm={confirmRemoveStop}
      />
    </form>
  );
}
