import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/feedback/Alert';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { ScheduleForm } from '@/features/scheduleMaster/components/ScheduleForm';
import { useRoute } from '@/hooks/routeManagement/useRoute';
import { useSchedule } from '@/hooks/scheduleMaster/useSchedule';
import { useScheduleFormOptions } from '@/hooks/scheduleMaster/useScheduleFormOptions';
import { getErrorMessage } from '@/services/api/apiError';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

export default function ScheduleEditPage() {
  const { routeId, scheduleId } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    data: schedule,
    loading: scheduleLoading,
    error: scheduleError,
    refresh: refreshSchedule,
  } = useSchedule(scheduleId);
  const effectiveRouteId = routeId || schedule?.routeId;
  const {
    data: route,
    loading: routeLoading,
    error: routeError,
    refresh: refreshRoute,
  } = useRoute(effectiveRouteId);
  const {
    drivers,
    vehicles,
    loading: optionsLoading,
    error: optionsError,
    refresh: refreshOptions,
  } = useScheduleFormOptions();

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await scheduleMasterService.update(scheduleId, payload);
      toast.success('Schedule updated successfully.');
      navigate(`/schedules/${effectiveRouteId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (scheduleLoading || routeLoading || optionsLoading) {
    return <LoadingState label="Loading schedule details" />;
  }

  const loadError = scheduleError || routeError;
  if (loadError) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState
          title="Could not load schedule for editing"
          message={loadError}
          onRetry={() => {
            refreshSchedule();
            refreshRoute();
          }}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={`Edit Schedule${route?.name ? ` – ${route.name}` : ''}`}
        description="Update assigned driver, vehicle, fare, operating days, or stop arrival timings."
        actions={
          <Button asChild variant="outline">
            <Link to={`/schedules/${effectiveRouteId}`}>
              <ArrowLeft />
              Back to schedules
            </Link>
          </Button>
        }
      />

      {optionsError ? (
        <Alert variant="warning" title="Could not load active drivers or vehicles" className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{optionsError}</span>
            <Button type="button" size="sm" variant="outline" onClick={refreshOptions}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : null}

      <ScheduleForm
        key={`${schedule?.id}-${route?.id}`}
        mode="edit"
        route={route}
        schedule={schedule}
        drivers={drivers}
        vehicles={vehicles}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/schedules/${effectiveRouteId}`)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
