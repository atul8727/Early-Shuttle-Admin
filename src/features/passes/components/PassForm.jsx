import { zodResolver } from '@hookform/resolvers/zod';
import {
  CalendarClock,
  Hash,
  IndianRupee,
  MapPin,
  Route as RouteIcon,
  Search,
  Ticket,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { FormField } from '@/components/forms/FormField';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Input } from '@/components/ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select';
import { cn } from '@/lib/utils';
import { normalizeRouteDetail } from '@/services/routeManagement/routeManagement.mapper';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';
import {
  buildPassPayload,
  createPassSchema,
  editPassSchema,
} from '@/utils/passes/passes.schemas';

function computePricePerRide(priceVal, ridesVal) {
  const price = Number(priceVal);
  const rides = Number(ridesVal);
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(rides) || rides <= 0) {
    return '';
  }
  return String(price / rides);
}

export function PassForm({
  mode = 'create',
  pass,
  customPassTypes = [],
  routes = [],
  onSubmit,
  onCancel,
  submitting = false,
}) {
  const editing = mode === 'edit';
  const [routeSearch, setRouteSearch] = useState('');
  const [routeDetailsMap, setRouteDetailsMap] = useState({});

  const mergedPassTypes = useMemo(() => {
    const list = [...customPassTypes];
    if (
      pass?.customPassTypeId &&
      !list.some((item) => item.id === pass.customPassTypeId)
    ) {
      list.unshift({
        id: pass.customPassTypeId,
        name: pass.duration || 'Selected Pass Type',
        rides: pass.rides,
        validityPeriod: pass.validityPeriod,
        isActive: false,
      });
    }
    return list;
  }, [customPassTypes, pass]);

  const mergedRoutes = useMemo(() => {
    const byId = new Map(routes.map((route) => [route.id, route]));
    (pass?.routes ?? []).forEach((route) => {
      if (route.id && !byId.has(route.id)) {
        byId.set(route.id, route);
      }
    });
    return Array.from(byId.values());
  }, [pass?.routes, routes]);

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editing ? editPassSchema : createPassSchema),
    defaultValues: {
      name: pass?.name ?? '',
      price: pass?.price !== null && pass?.price !== undefined ? String(pass.price) : '',
      custom_pass_type_id: pass?.customPassTypeId ?? '',
      price_per_ride:
        pass?.pricePerRide !== null && pass?.pricePerRide !== undefined
          ? String(pass.pricePerRide)
          : '',
      rides: pass?.rides !== null && pass?.rides !== undefined ? String(pass.rides) : '',
      validity_period:
        pass?.validityPeriod !== null && pass?.validityPeriod !== undefined
          ? `${pass.validityPeriod} Days`
          : '',
      route_ids: Array.isArray(pass?.routes) ? pass.routes.map((r) => r.id).filter(Boolean) : [],
    },
  });

  const selectedPassTypeId = useWatch({ control, name: 'custom_pass_type_id' });
  const priceValue = useWatch({ control, name: 'price' });
  const ridesValue = useWatch({ control, name: 'rides' });
  const validityValue = useWatch({ control, name: 'validity_period' });
  const watchedRouteIds = useWatch({ control, name: 'route_ids' });
  const selectedRouteIds = useMemo(() => watchedRouteIds ?? [], [watchedRouteIds]);

  useEffect(() => {
    const missingIds = selectedRouteIds.filter((id) => id && !routeDetailsMap[id]);
    if (missingIds.length === 0) return undefined;

    const controller = new AbortController();
    Promise.all(
      missingIds.map(async (routeId) => {
        try {
          const response = await routeManagementService.get(routeId, { signal: controller.signal });
          return [routeId, normalizeRouteDetail(response)];
        } catch {
          return null;
        }
      }),
    ).then((results) => {
      if (controller.signal.aborted) return;
      const entries = results.filter(Boolean);
      if (entries.length === 0) return;
      setRouteDetailsMap((prev) => {
        const next = { ...prev };
        entries.forEach(([id, detail]) => {
          next[id] = detail;
        });
        return next;
      });
    });

    return () => controller.abort();
  }, [routeDetailsMap, selectedRouteIds]);

  const handlePriceChange = (event) => {
    const nextPrice = event.target.value;
    setValue('price', nextPrice, { shouldValidate: true });
    const perRide = computePricePerRide(nextPrice, ridesValue);
    setValue('price_per_ride', perRide, { shouldValidate: Boolean(perRide) });
  };

  const handleRidesChange = (event) => {
    const nextRides = event.target.value;
    setValue('rides', nextRides, { shouldValidate: true });
    const perRide = computePricePerRide(priceValue, nextRides);
    if (perRide) {
      setValue('price_per_ride', perRide, { shouldValidate: true });
    }
  };

  const handlePassTypeChange = (nextTypeId) => {
    setValue('custom_pass_type_id', nextTypeId, { shouldValidate: true });
    const selectedType = mergedPassTypes.find((item) => item.id === nextTypeId);
    if (!selectedType) return;

    const nextRides =
      selectedType.rides !== null && selectedType.rides !== undefined
        ? String(selectedType.rides)
        : '';
    setValue('rides', nextRides, { shouldValidate: true });
    setValue(
      'validity_period',
      selectedType.validityPeriod !== null && selectedType.validityPeriod !== undefined
        ? `${selectedType.validityPeriod} Days`
        : '',
    );
    const perRide = computePricePerRide(priceValue, nextRides);
    if (perRide) {
      setValue('price_per_ride', perRide, { shouldValidate: true });
    }
  };

  const toggleRoute = (routeId, checked) => {
    const nextIds = checked
      ? [...new Set([...selectedRouteIds, routeId])]
      : selectedRouteIds.filter((id) => id !== routeId);
    setValue('route_ids', nextIds, { shouldValidate: true });
  };

  const filteredRoutes = useMemo(() => {
    const needle = routeSearch.trim().toLowerCase();
    if (!needle) return mergedRoutes;
    return mergedRoutes.filter(
      (route) =>
        route.name?.toLowerCase().includes(needle) ||
        String(route.routeCode ?? '').includes(needle),
    );
  }, [mergedRoutes, routeSearch]);

  const selectedRoutesList = useMemo(
    () =>
      selectedRouteIds
        .map((id) => mergedRoutes.find((route) => route.id === id))
        .filter(Boolean),
    [mergedRoutes, selectedRouteIds],
  );

  const handleFormSubmit = (values) => onSubmit(buildPassPayload(values));

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Pass Details</CardTitle>
          <CardDescription>
            Configure the pass name, pricing, custom pass type duration, and number of rides.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          <FormField label="Pass Name" error={errors.name?.message} required>
            <Input
              icon={Ticket}
              iconClassName="text-primary"
              placeholder="Enter pass name"
              {...register('name')}
            />
          </FormField>

          <FormField label="Pass Price" error={errors.price?.message} required>
            <Input
              icon={IndianRupee}
              iconClassName="text-primary"
              type="number"
              min="0"
              step="any"
              placeholder="Enter pass price"
              value={priceValue ?? ''}
              onChange={handlePriceChange}
            />
          </FormField>

          <FormField label="Pass type" error={errors.custom_pass_type_id?.message} required>
            <Select
              value={selectedPassTypeId || undefined}
              onValueChange={handlePassTypeChange}
            >
              <SelectTrigger icon={CalendarClock} iconClassName="text-primary">
                <SelectValue placeholder="Select pass type" />
              </SelectTrigger>
              <SelectContent>
                {mergedPassTypes.length === 0 ? (
                  <div className="px-3 py-2 text-xs text-muted-foreground">
                    No active custom pass types found
                  </div>
                ) : (
                  mergedPassTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id}>
                      {type.name}
                      {type.rides !== null ? ` (${type.rides} rides)` : ''}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </FormField>

          <FormField label="Price Per Ride" error={errors.price_per_ride?.message} required>
            <Input
              icon={IndianRupee}
              iconClassName="text-accent"
              type="number"
              min="0"
              step="any"
              placeholder="Auto-calculated from price ÷ rides"
              {...register('price_per_ride')}
            />
          </FormField>

          <FormField label="Number of Rides" error={errors.rides?.message} required>
            <Input
              icon={Hash}
              iconClassName="text-primary"
              type="number"
              min="1"
              step="1"
              placeholder="Enter number of rides"
              value={ridesValue ?? ''}
              onChange={handleRidesChange}
            />
          </FormField>

          <FormField label="Validity Period">
            <Input
              icon={CalendarClock}
              iconClassName="text-muted-foreground"
              readOnly
              disabled
              placeholder="Select pass type to check validity"
              value={validityValue ?? ''}
            />
          </FormField>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Routes and Stops</CardTitle>
            <CardDescription>
              Select one or more routes covered by this pass and review their stops.
            </CardDescription>
          </div>
          <Badge variant="primary" className="self-start sm:self-auto">
            {selectedRoutesList.length} Routes Selected
          </Badge>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-2">
          <FormField
            label="Route Name"
            error={errors.route_ids?.message}
            required
            className="min-w-0"
          >
            <div className="min-w-0 space-y-3">
              <Input
                icon={Search}
                placeholder="Search route by name or code"
                value={routeSearch}
                onChange={(event) => setRouteSearch(event.target.value)}
              />

              {selectedRoutesList.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {selectedRoutesList.map((route) => (
                    <Badge key={route.id} variant="primary" className="gap-1.5 pr-1.5">
                      <span className="max-w-56 truncate">
                        {route.routeCode ? `#${route.routeCode} ` : ''}
                        {route.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleRoute(route.id, false)}
                        aria-label={`Remove route ${route.name}`}
                        className="rounded-full p-0.5 hover:bg-primary/20"
                      >
                        <X className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : null}

              <div className="scrollbar-thin max-h-56 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-muted/15">
                {filteredRoutes.length === 0 ? (
                  <p className="px-4 py-6 text-center text-xs text-muted-foreground">
                    No matching routes found.
                  </p>
                ) : (
                  filteredRoutes.map((route) => {
                    const checked = selectedRouteIds.includes(route.id);
                    return (
                      <label
                        key={route.id}
                        className={cn(
                          'flex cursor-pointer items-start gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-primary-soft/35',
                          checked && 'bg-primary-soft/45',
                        )}
                      >
                        <Checkbox
                          className="mt-0.5"
                          checked={checked}
                          onCheckedChange={(state) => toggleRoute(route.id, Boolean(state))}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="break-words font-medium text-foreground">
                            {route.name || 'N/A'}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Route Code: {route.routeCode ?? 'N/A'}
                            {route.distance !== null && route.distance !== undefined
                              ? ` · ${route.distance} km`
                              : ''}
                          </p>
                        </div>
                      </label>
                    );
                  })
                )}
              </div>
            </div>
          </FormField>

          <div className="min-w-0 space-y-1.5">
            <p className="text-sm font-medium text-foreground">Stops</p>
            <div className="scrollbar-thin max-h-[17.5rem] space-y-3 overflow-y-auto rounded-lg border border-border bg-muted/15 p-3.5">
              {selectedRoutesList.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-muted-foreground">
                  <RouteIcon className="mb-2 size-5 text-muted-foreground/70" />
                  Select one or more routes on the left to view their stops.
                </div>
              ) : (
                selectedRoutesList.map((route) => {
                  const detail = routeDetailsMap[route.id];
                  const stops = detail?.stops ?? [];
                  return (
                    <div
                      key={route.id}
                      className="rounded-lg border border-border bg-card p-3"
                    >
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-foreground">{route.name}</p>
                        <Badge variant="neutral">Code: {route.routeCode ?? 'N/A'}</Badge>
                      </div>
                      {!detail ? (
                        <p className="text-xs text-muted-foreground">Loading stops...</p>
                      ) : stops.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No stops found.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {stops.map((stop, idx) => (
                            <span
                              key={stop.id || idx}
                              className="inline-flex items-center gap-1 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs text-foreground"
                            >
                              <MapPin className="size-3 text-primary" />
                              <span>
                                {idx + 1}. {stop.name || 'Stop'}
                              </span>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
            Cancel
          </Button>
        ) : null}
        <Button type="submit" loading={submitting}>
          {submitting
            ? editing
              ? 'Updating Pass...'
              : 'Creating Pass...'
            : editing
              ? 'Update Pass'
              : 'Confirm'}
        </Button>
      </div>
    </form>
  );
}
