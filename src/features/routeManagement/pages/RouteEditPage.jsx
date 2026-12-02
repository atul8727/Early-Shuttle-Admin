import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { RouteForm } from '@/features/routeManagement/components/RouteForm';
import { useRoute } from '@/hooks/routeManagement/useRoute';
import { useRouteMetadata } from '@/hooks/routeManagement/useRouteMetadata';
import { getErrorMessage } from '@/services/api/apiError';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

export default function RouteEditPage() {
  const { routeId } = useParams();
  const navigate = useNavigate();
  const { data: route, loading: routeLoading, error: routeError, refresh } = useRoute(routeId);
  const { data: metadata, loading: metaLoading } = useRouteMetadata();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await routeManagementService.update(routeId, payload);
      toast.success('Route updated successfully.');
      navigate(`/routes/${routeId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (routeLoading || metaLoading) return <LoadingState label="Loading route details" />;
  if (routeError) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState title="Could not load this route" message={routeError} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title="Edit Route"
        description={`Update ${route.name || 'route'}'s details, coordinates, and stops.`}
        actions={
          <Button asChild variant="outline">
            <Link to={`/routes/${routeId}`}>
              <ArrowLeft />
              Back to route
            </Link>
          </Button>
        }
      />

      <RouteForm
        mode="edit"
        route={route}
        metadata={metadata}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    </PageContainer>
  );
}
