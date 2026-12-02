import { ArrowLeft, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { DriverForm } from '@/features/vehicleDriver/components/DriverForm';
import { useDriver } from '@/hooks/vehicleDriver/useDriver';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export default function DriverEditPage() {
  const { driverId } = useParams();
  const navigate = useNavigate();
  const { data: driver, loading, error, refresh } = useDriver(driverId);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await vehicleDriverService.updateDriver(driverId, payload);
      toast.success('Driver updated successfully.');
      navigate(`/drivers/${driverId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading driver details" />;
  if (error) {
    return (
      <PageContainer className="max-w-5xl">
        <ErrorState title="Could not load this driver" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Edit Driver"
        description={`Update ${driver.fullName || 'driver'}'s profile and KYC details.`}
        actions={
          <Button asChild variant="outline">
            <Link to={`/drivers/${driverId}`}>
              <ArrowLeft />
              Back to driver
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <UserRound className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Driver Information</h2>
              <p className="text-sm text-muted-foreground">
                Please fill in the necessary information to update the driver details.
              </p>
            </div>
          </div>

          <DriverForm driver={driver} onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
