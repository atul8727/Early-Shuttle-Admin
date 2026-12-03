import { ArrowLeft } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { PASS_TABS } from '@/config/passes/passes.config';
import { CustomPassForm } from '@/features/customPasses/components/CustomPassForm';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { customPassesService } from '@/services/customPasses/customPasses.service';

const RETURN_PATH = `${ROUTES.passes}?tab=${PASS_TABS.customPass}`;

export default function CustomPassCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await customPassesService.create(payload);
      toast.success('Custom pass created successfully.');
      navigate(RETURN_PATH);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Custom Pass"
        description="Please fill in the necessary information to add the custom pass. Make sure all fields are completed."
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
        mode="create"
        onSubmit={handleSubmit}
        onCancel={() => navigate(RETURN_PATH)}
        submitting={submitting}
      />
    </PageContainer>
  );
}
