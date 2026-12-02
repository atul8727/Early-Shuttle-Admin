import { ArrowLeft, Bus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { VehicleForm } from '@/features/vehicleDriver/components/VehicleForm';
import { useVehicle } from '@/hooks/vehicleDriver/useVehicle';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export default function VehicleEditPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { data: vehicle, loading, error, refresh } = useVehicle(vehicleId);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await vehicleDriverService.updateVehicle(vehicleId, payload);
      toast.success('Vehicle updated successfully.');
      navigate(`/vehicles/${vehicleId}`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState label="Loading vehicle details" />;
  if (error) {
    return (
      <PageContainer className="max-w-5xl">
        <ErrorState title="Could not load this vehicle" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Edit Vehicle"
        description={`Update ${vehicle.vehicleNumber || 'vehicle'}'s registration and owner details.`}
        actions={
          <Button asChild variant="outline">
            <Link to={`/vehicles/${vehicleId}`}>
              <ArrowLeft />
              Back to vehicle
            </Link>
          </Button>
        }
      />

      <Card>
        <CardContent className="p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-control border border-primary/30 bg-primary-soft text-primary-text">
              <Bus className="size-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold">Vehicle Information</h2>
              <p className="text-sm text-muted-foreground">
                Update vehicle specifications, dates, and owner contact details.
              </p>
            </div>
          </div>

          <VehicleForm vehicle={vehicle} onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
