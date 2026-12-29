import { format } from 'date-fns';
import { ArrowLeft, Clock, MapPin, Navigation, Pencil, Route as RouteIcon } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { useRoute } from '@/hooks/routeManagement/useRoute';
import { ROUTES } from '@/routes/routeConfig';

const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy, hh:mm a');
};

function Detail({ label, children }) {
  return (
    <div className="border-b border-border py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 break-words font-medium text-foreground">{children ?? 'N/A'}</div>
    </div>
  );
}

function formatCoords(coords) {
  if (!coords || coords.lat === null || coords.lng === null) return 'N/A';
  return `${coords.lat}, ${coords.lng}`;
}

export default function RouteDetailPage() {
  const { routeId } = useParams();
  const { data: route, loading, error, refresh } = useRoute(routeId);

  if (loading) return <LoadingState label="Loading route details" />;
  if (error) {
    return (
      <PageContainer>
        <ErrorState title="Could not load this route" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={route.name || 'N/A'}
        description="Route details, coordinates, and ordered stop sequence."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={ROUTES.routes}>
                <ArrowLeft />
                Back to routes
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/routes/${route.id}/edit`}>
                <Pencil />
                Edit route
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.05fr_.95fr]">
        <Card>
          <CardHeader>
            <CardTitle>Route information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-x-8 md:grid-cols-2">
            <Detail label="Route ID">
              <CopyableText value={route.id} maxLength={12} label="Route ID" />
            </Detail>
            <Detail label="Route code">{route.routeCode ?? 'N/A'}</Detail>
            <Detail label="Route type">
              <Badge variant={route.routeType === 'B2B' ? 'accent' : 'neutral'}>
                {route.routeType || 'N/A'}
              </Badge>
            </Detail>
            <Detail label="Status">
              <Badge variant={route.isActive ? 'success' : 'neutral'}>
                {route.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </Detail>
            <Detail label="Start location">
              <p>{route.startLocation || 'N/A'}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatCoords(route.startCoordinates)}
              </p>
            </Detail>
            <Detail label="End location">
              <p>{route.lastLocation || 'N/A'}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatCoords(route.endCoordinates)}
              </p>
            </Detail>
            <Detail label="Organization ID">
              <CopyableText value={route.organizationId} maxLength={12} label="Organization ID" />
            </Detail>
            <Detail label="Via / Description">{route.description || 'N/A'}</Detail>
            <Detail label="Created at">{formatDateTime(route.createdAt)}</Detail>
            <Detail label="Updated at">{formatDateTime(route.updatedAt)}</Detail>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Route summary</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-3 gap-3">
              <div className="rounded-control border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Navigation className="size-3.5 text-primary-text" />
                  Distance
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {route.distance !== null ? `${route.distance} KM` : 'N/A'}
                </p>
              </div>
              <div className="rounded-control border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <Clock className="size-3.5 text-primary-text" />
                  Duration
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {route.estimatedDurationLabel}
                </p>
              </div>
              <div className="rounded-control border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <RouteIcon className="size-3.5 text-primary-text" />
                  Stops
                </p>
                <p className="mt-1 font-display text-xl font-bold">{route.stops.length}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Stops sequence ({route.stops.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {route.stops.length === 0 ? (
                <p className="text-sm text-muted-foreground">N/A</p>
              ) : (
                route.stops.map((stop, index) => {
                  const isStart = index === 0;
                  const isEnd = index === route.stops.length - 1 && route.stops.length > 1;
                  return (
                    <div
                      key={stop.id || `${stop.stopSequence}-${index}`}
                      className="flex flex-col justify-between gap-2 rounded-control border border-border bg-muted/25 p-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary-text">
                          {stop.stopSequence}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-foreground">{stop.name || 'N/A'}</p>
                            {isStart ? (
                              <Badge variant="success">Start</Badge>
                            ) : isEnd ? (
                              <Badge variant="accent">End</Badge>
                            ) : null}
                          </div>
                          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3 shrink-0" />
                            <span>
                              {stop.latitude !== null && stop.longitude !== null
                                ? `${stop.latitude}, ${stop.longitude}`
                                : 'N/A'}
                            </span>
                          </p>
                        </div>
                      </div>
                      <CopyableText value={stop.id} maxLength={7} label="Stop ID" />
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
