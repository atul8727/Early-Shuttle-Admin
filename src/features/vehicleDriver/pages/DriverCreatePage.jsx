import { ArrowLeft, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DriverForm } from '@/features/vehicleDriver/components/DriverForm';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export default function DriverCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await vehicleDriverService.createDriver(payload);
      toast.success('Driver added successfully.');
      navigate(`${ROUTES.vehicles}?tab=drivers`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Driver"
        description="Register a new driver with license, KYC documents, and login PIN."
        actions={
          <Button asChild variant="outline">
            <Link to={`${ROUTES.vehicles}?tab=drivers`}>
              <ArrowLeft />
              Back to drivers
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <UserPlus className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Driver Information</h2>
              <p className="text-sm text-muted-foreground">
                All fields are required to register a driver.
              </p>
            </div>
          </div>

          <DriverForm mode="create" onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
