import {
  ArrowLeft,
  Bus,
  CalendarClock,
  Clock,
  IndianRupee,
  MapPin,
  Pencil,
  Route as RouteIcon,
  UserCheck,
} from 'lucide-react';
import { Link, useParams } from 'react-router';
import { Can } from '@/components/common/Can';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { useSchedule } from '@/hooks/scheduleMaster/useSchedule';
import { formatCurrency } from '@/lib/format';

function Detail({ label, children }) {
  return (
    <div className="border-b border-border py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 break-words font-medium text-foreground">{children ?? 'N/A'}</div>
    </div>
  );
}

export default function ScheduleDetailPage() {
  const { routeId, scheduleId } = useParams();
  const { data: schedule, loading, error, refresh } = useSchedule(scheduleId);

  if (loading) return <LoadingState label="Loading schedule details" />;
  if (error) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState title="Could not load this schedule" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  const effectiveRouteId = routeId || schedule.routeId;
  const days = schedule.operatingDays ?? [];
  const stopTimings = schedule.stopTimings ?? [];

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title="View Schedule"
        description="Inspect route metadata, assigned driver and vehicle, operating days, and stop arrival timings."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`/schedules/${effectiveRouteId}`}>
                <ArrowLeft />
                Back to schedules
              </Link>
            </Button>
            <Can permission={PERMISSIONS.SCHEDULE_UPDATE}>
              <Button asChild>
                <Link to={`/schedules/${effectiveRouteId}/${schedule.id}/edit`}>
                  <Pencil />
                  Edit Schedule
                </Link>
              </Button>
            </Can>
          </>
        }
      />

      <Card className="mb-6 border-primary/30 bg-primary-soft/35">
        <CardContent className="flex flex-wrap items-center justify-between gap-4 py-4">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <RouteIcon className="size-5" />
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-base font-semibold text-foreground">
                  Route Name: {schedule.route?.name || 'N/A'}
                </p>
                <Badge variant="primary">Route Code: {schedule.route?.routeCode ?? 'N/A'}</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {schedule.route?.startLocation || 'N/A'} → {schedule.route?.lastLocation || 'N/A'}
                {schedule.route?.distance !== null && schedule.route?.distance !== undefined
                  ? ` · ${schedule.route.distance} km`
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={schedule.scheduleType === 'REVERSE' ? 'accent' : 'neutral'}>
              {schedule.scheduleType || 'N/A'}
            </Badge>
            <Badge variant={schedule.isActive ? 'success' : 'neutral'}>
              {schedule.isActive ? 'Active' : 'Inactive'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="mb-6 grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center gap-2.5">
            <CalendarClock className="size-4 text-primary" />
            <CardTitle>Schedule Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <Detail label="Schedule ID">
              <CopyableText value={schedule.id} maxLength={12} label="Schedule ID" />
            </Detail>
            <Detail label="Start Time">{schedule.startTimeLabel || 'N/A'}</Detail>
            <Detail label="Reach Time">{schedule.reachTimeLabel || 'N/A'}</Detail>
            <Detail label="Fare">
              <span className="inline-flex items-center gap-1">
                <IndianRupee className="size-3.5 text-primary" />
                {schedule.fareAmount !== null ? formatCurrency(schedule.fareAmount) : 'N/A'}
              </span>
            </Detail>
            <Detail label="Operating Days">
              {days.length === 0 ? (
                'N/A'
              ) : days.length === 7 ? (
                <Badge variant="primary">All 7 Days</Badge>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {days.map((day) => (
                    <Badge key={day} variant="neutral">
                      {day}
                    </Badge>
                  ))}
                </div>
              )}
            </Detail>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2.5">
            <UserCheck className="size-4 text-primary" />
            <CardTitle>Driver Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Detail label="Driver Name">{schedule.driver?.fullName || 'N/A'}</Detail>
            <Detail label="Phone Number">{schedule.driver?.phoneNumber || 'N/A'}</Detail>
            <Detail label="License Number">{schedule.driver?.licenseNumber || 'N/A'}</Detail>
            <Detail label="Driver ID">
              <CopyableText value={schedule.driverId} maxLength={12} label="Driver ID" />
            </Detail>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center gap-2.5">
            <Bus className="size-4 text-accent" />
            <CardTitle>Vehicle Details</CardTitle>
          </CardHeader>
          <CardContent>
            <Detail label="Vehicle Number">{schedule.vehicle?.vehicleNumber || 'N/A'}</Detail>
            <Detail label="Vehicle Model">{schedule.vehicle?.vehicleModel || 'N/A'}</Detail>
            <Detail label="Seating Capacity">
              {schedule.vehicle?.seatingCapacity !== null &&
              schedule.vehicle?.seatingCapacity !== undefined
                ? `${schedule.vehicle.seatingCapacity} seats`
                : 'N/A'}
            </Detail>
            <Detail label="Vehicle ID">
              <CopyableText value={schedule.vehicleId} maxLength={12} label="Vehicle ID" />
            </Detail>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <CardTitle>Stop Arrival Timings</CardTitle>
          <Badge variant="neutral">{stopTimings.length} Stops</Badge>
        </CardHeader>
        <CardContent className="p-0">
          {stopTimings.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-muted-foreground">
              No stop timings available for this schedule.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-y border-border bg-muted/40 text-left">
                    <th className="w-28 px-6 py-3 font-semibold text-muted-foreground">
                      Serial Number
                    </th>
                    <th className="px-4 py-3 font-semibold text-muted-foreground">Stops</th>
                    <th className="w-56 px-6 py-3 font-semibold text-muted-foreground">
                      Estimated Arrival time
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {stopTimings.map((item, index) => (
                    <tr key={item.id || `${item.stopId}-${index}`} className="hover:bg-muted/20">
                      <td className="px-6 py-3.5 font-medium text-muted-foreground">{index + 1}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-start gap-2">
                          <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                          <div>
                            <p className="font-medium text-foreground">
                              {item.stop?.name || 'N/A'}
                            </p>
                            {item.stop?.landmark || item.stop?.zone ? (
                              <p className="text-xs text-muted-foreground">
                                {[item.stop.landmark, item.stop.zone].filter(Boolean).join(' · ')}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-3.5 font-medium text-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="size-3.5 text-primary" />
                          {item.estimatedArrivalTimeLabel || item.estimatedArrivalTime || 'N/A'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  );
}
