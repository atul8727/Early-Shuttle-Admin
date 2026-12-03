import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Alert } from '@/components/feedback/Alert';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { PASS_TABS } from '@/config/passes/passes.config';
import { PassForm } from '@/features/passes/components/PassForm';
import { usePassFormOptions } from '@/hooks/passes/usePassFormOptions';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { passesService } from '@/services/passes/passes.service';

const RETURN_PATH = `${ROUTES.passes}?tab=${PASS_TABS.pass}`;

export default function PassCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const { customPassTypes, routes, loading, error, refresh } = usePassFormOptions();

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await passesService.create(payload);
      toast.success('Pass created successfully.');
      navigate(RETURN_PATH);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading pass types and routes" />;
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title="Add Pass"
        description="Please fill in the necessary information to create a new pass and assign routes."
        actions={
          <Button asChild variant="outline">
            <Link to={RETURN_PATH}>
              <ArrowLeft />
              Back to passes
            </Link>
          </Button>
        }
      />

      {error ? (
        <Alert variant="warning" title="Could not load pass configuration" className="mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button type="button" size="sm" variant="outline" onClick={refresh}>
              Retry
            </Button>
          </div>
        </Alert>
      ) : null}

      <PassForm
        mode="create"
        customPassTypes={customPassTypes}
        routes={routes}
        onSubmit={handleSubmit}
        onCancel={() => navigate(RETURN_PATH)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
