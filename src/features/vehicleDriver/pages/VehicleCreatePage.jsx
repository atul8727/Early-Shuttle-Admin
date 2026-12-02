import { ArrowLeft, Bus } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { VehicleForm } from '@/features/vehicleDriver/components/VehicleForm';
import { ROUTES } from '@/routes/routeConfig';
import { getErrorMessage } from '@/services/api/apiError';
import { vehicleDriverService } from '@/services/vehicleDriver/vehicleDriver.service';

export default function VehicleCreatePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await vehicleDriverService.createVehicle(payload);
      toast.success('Vehicle added successfully.');
      navigate(`${ROUTES.vehicles}?tab=vehicles`);
    } catch (submitError) {
      toast.error(getErrorMessage(submitError));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Add Vehicle"
        description="Register a new fleet vehicle with registration and owner details."
        actions={
          <Button asChild variant="outline">
            <Link to={`${ROUTES.vehicles}?tab=vehicles`}>
              <ArrowLeft />
              Back to vehicles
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
                All fields are required to register a vehicle.
              </p>
            </div>
          </div>

          <VehicleForm mode="create" onSubmit={handleSubmit} submitting={submitting} />
        </CardContent>
      </Card>
    </PageContainer>
  );
}
