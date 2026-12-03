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
import { useScheduleFormOptions } from '@/hooks/scheduleMaster/useScheduleFormOptions';
import { getErrorMessage } from '@/services/api/apiError';
import { scheduleMasterService } from '@/services/scheduleMaster/scheduleMaster.service';

export default function ScheduleCreatePage() {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const {
    data: route,
    loading: routeLoading,
    error: routeError,
    refresh: refreshRoute,
  } = useRoute(routeId);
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
      await scheduleMasterService.create(payload);
      toast.success('Schedule created successfully.');
      navigate(`/schedules/${routeId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (routeLoading || optionsLoading) {
    return <LoadingState label="Loading route stops, drivers, and vehicles" />;
  }

  if (routeError) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState
          title="Could not load route stops"
          message={routeError}
          onRetry={refreshRoute}
        />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={`Add Schedule${route?.name ? ` – ${route.name}` : ''}`}
        description="Assign an active driver and vehicle, define trip timings, and set stop arrival times."
        actions={
          <Button asChild variant="outline">
            <Link to={`/schedules/${routeId}`}>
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
        key={route?.id || routeId}
        mode="create"
        route={route}
        drivers={drivers}
        vehicles={vehicles}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/schedules/${routeId}`)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
