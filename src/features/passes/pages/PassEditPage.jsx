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
import { PASS_TABS } from '@/config/passes/passes.config';
import { PassForm } from '@/features/passes/components/PassForm';
import { usePass } from '@/hooks/passes/usePass';
import { usePassFormOptions } from '@/hooks/passes/usePassFormOptions';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { passesService } from '@/services/passes/passes.service';

const RETURN_PATH = `${ROUTES.passes}?tab=${PASS_TABS.pass}`;

export default function PassEditPage() {
  const { passId } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const { data: pass, loading: passLoading, error: passError, refresh: refreshPass } = usePass(passId);
  const {
    customPassTypes,
    routes,
    loading: optionsLoading,
    error: optionsError,
    refresh: refreshOptions,
  } = usePassFormOptions();

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await passesService.update(passId, payload);
      toast.success('Pass updated successfully.');
      navigate(RETURN_PATH);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (passLoading || optionsLoading) {
    return <LoadingState label="Loading pass details" />;
  }

  if (passError) {
    return (
      <PageContainer className="max-w-6xl">
        <ErrorState title="Could not load this pass" message={passError} onRetry={refreshPass} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={`Edit Pass${pass?.name ? ` – ${pass.name}` : ''}`}
        description="Update pass pricing, custom pass type, rides, and assigned routes."
        actions={
          <Button asChild variant="outline">
            <Link to={RETURN_PATH}>
              <ArrowLeft />
              Back to passes
            </Link>
          </Button>
        }
      />

      {optionsError ? (
        <Alert variant="warning" title="Could not load pass configuration" className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{optionsError}</span>
            <Button type="button" size="sm" variant="outline" onClick={refreshOptions}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : null}

      <PassForm
        key={pass?.id}
        mode="edit"
        pass={pass}
        customPassTypes={customPassTypes}
        routes={routes}
        onSubmit={handleSubmit}
        onCancel={() => navigate(RETURN_PATH)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
