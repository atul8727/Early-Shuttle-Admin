import { ArrowLeft, Building2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { OrganizationForm } from '@/features/corporate/components/OrganizationForm';
import { useOrganization } from '@/hooks/corporate/useOrganization';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

export default function OrganizationEditPage() {
  const { organizationId } = useParams();
  const navigate = useNavigate();
  const { data: organization, loading, error, refresh } = useOrganization(organizationId);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await corporateService.updateOrganization(organizationId, payload);
      toast.success('Corporate updated successfully.');
      navigate(ROUTES.corporate);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading organization details" />;
  if (error) {
    return (
      <PageContainer className="max-w-5xl">
        <ErrorState title="Could not load this organization" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Edit Organization"
        description={`Update ${organization.name || 'organization'}'s details and domain settings.`}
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
                Update organization name, domain, launch date, and address.
              </p>
            </div>
          </div>

          <OrganizationForm
            mode="edit"
            organization={organization}
            onSubmit={handleSubmit}
            submitting={submitting}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
