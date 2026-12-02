import { ArrowLeft, Building2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { OrganizationForm } from '@/features/corporate/components/OrganizationForm';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

export default function OrganizationCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await corporateService.createOrganization(payload);
      toast.success('Corporate organization created successfully.');
      navigate(ROUTES.corporate);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Organization"
        description="Register a new corporate partner organization and domain."
        actions={
          <Button asChild variant="outline">
            <Link to={ROUTES.corporate}>
              <ArrowLeft />
              Back to organizations
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <Building2 className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Organization Information</h2>
              <p className="text-sm text-muted-foreground">
                All fields are required to create an organization.
              </p>
            </div>
          </div>

          <OrganizationForm mode="create" onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
