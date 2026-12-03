import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { PASS_TABS } from '@/config/passes/passes.config';
import { CustomPassForm } from '@/features/customPasses/components/CustomPassForm';
import { useCustomPass } from '@/hooks/customPasses/useCustomPass';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { customPassesService } from '@/services/customPasses/customPasses.service';

const RETURN_PATH = `${ROUTES.passes}?tab=${PASS_TABS.customPass}`;

export default function CustomPassEditPage() {
  const { customPassId } = useParams();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const { data: customPass, loading, error, refresh } = useCustomPass(customPassId);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await customPassesService.update(customPassId, payload);
      toast.success('Custom pass updated successfully.');
      navigate(RETURN_PATH);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading custom pass details" />;
  }

  if (error) {
    return (
      <PageContainer className="max-w-5xl">
        <ErrorState title="Could not load custom pass" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title={`Edit Custom Pass${customPass?.name ? ` – ${customPass.name}` : ''}`}
        description="Update custom pass name, validity period, number of rides, and carry forward option."
        actions={
          <Button asChild variant="outline">
            <Link to={RETURN_PATH}>
              <ArrowLeft />
              Back to custom passes
            </Link>
          </Button>
        }
      />

      <CustomPassForm
        key={customPass?.id}
        mode="edit"
        customPass={customPass}
        onSubmit={handleSubmit}
        onCancel={() => navigate(RETURN_PATH)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
