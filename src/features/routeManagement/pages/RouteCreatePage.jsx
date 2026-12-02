import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { RouteForm } from '@/features/routeManagement/components/RouteForm';
import { useRouteMetadata } from '@/hooks/routeManagement/useRouteMetadata';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

export default function RouteCreatePage() {
  const navigate = useNavigate();
  const { data: metadata, loading, error, refresh } = useRouteMetadata();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await routeManagementService.create(payload);
      toast.success('Route created successfully.');
      navigate(ROUTES.routes);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading route configuration" />;
  if (error) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState title="Could not load route metadata" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title="Create Route"
        description="Configure route details, start and end stops, and intermediate stops."
        actions={
          <Button asChild variant="outline">
            <Link to={ROUTES.routes}>
              <ArrowLeft />
              Back to routes
            </Link>
          </Button>
        }
      />

      <RouteForm metadata={metadata} onSubmit={handleSubmit} submitting={submitting} />
    </PageContainer>
  );
}
