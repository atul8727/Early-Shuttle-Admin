import { format } from 'date-fns';
import { ArrowLeft, Bus, Pencil } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { useVehicle } from '@/hooks/vehicleDriver/useVehicle';
import { ROUTES } from '@/routes/routeConfig';

const formatDate = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy');
};

const formatDateTime = (value) => {
  if (!value) return 'N/A';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? 'N/A' : format(parsed, 'dd/MM/yyyy, hh:mm a');
};

function Detail({ label, children }) {
  return (
    <div className="border-b border-border py-3 last:border-0">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <div className="mt-1 break-words font-medium text-foreground">{children ?? 'N/A'}</div>
    </div>
  );
}

export default function VehicleDetailPage() {
  const { vehicleId } = useParams();
  const { data: vehicle, loading, error, refresh } = useVehicle(vehicleId);

  if (loading) return <LoadingState label="Loading vehicle details" />;
  if (error) {
    return (
      <PageContainer>
        <ErrorState title="Could not load this vehicle" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={vehicle.vehicleNumber || 'N/A'}
        description="Vehicle registration, capacity, and owner details."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`${ROUTES.vehicles}?tab=vehicles`}>
                <ArrowLeft />
                Back to vehicles
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/vehicles/${vehicle.id}/edit`}>
                <Pencil />
                Edit vehicle
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Vehicle information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-x-8 md:grid-cols-2">
            <Detail label="Vehicle ID">
              <CopyableText value={vehicle.id} maxLength={12} label="Vehicle ID" />
            </Detail>
            <Detail label="Vehicle number">{vehicle.vehicleNumber || 'N/A'}</Detail>
            <Detail label="Make / Model">{vehicle.vehicleModel || 'N/A'}</Detail>
            <Detail label="Seating capacity">
              {vehicle.seatingCapacity !== null ? `${vehicle.seatingCapacity} seats` : 'N/A'}
            </Detail>
            <Detail label="Chassis number">{vehicle.chassisNumber || 'N/A'}</Detail>
            <Detail label="Status">
              <Badge variant={vehicle.isActive ? 'success' : 'neutral'}>
                {vehicle.isActive ? 'Active' : 'Inactive'}
              </Badge>
            </Detail>
            <Detail label="Registration date">{formatDate(vehicle.registrationDate)}</Detail>
            <Detail label="Creation date">{formatDate(vehicle.createdDate)}</Detail>
            <Detail label="Created at">{formatDateTime(vehicle.createdAt)}</Detail>
            <Detail label="Updated at">{formatDateTime(vehicle.updatedAt)}</Detail>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Owner details</CardTitle>
            </CardHeader>
            <CardContent>
              <Detail label="Owner name">{vehicle.ownerName || 'N/A'}</Detail>
              <Detail label="Phone number">{vehicle.phoneNumber || 'N/A'}</Detail>
              <Detail label="Owner address">{vehicle.ownerAddress || 'N/A'}</Detail>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick summary</CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-4">
              <span className="flex size-12 items-center justify-center rounded-card border border-primary/30 bg-primary-soft text-primary-text">
                <Bus className="size-6" />
              </span>
              <div>
                <p className="font-display text-lg font-bold">
                  {vehicle.vehicleModel || 'N/A'}
                </p>
                <p className="text-sm text-muted-foreground">
                  {vehicle.seatingCapacity !== null
                    ? `${vehicle.seatingCapacity} passenger seats`
                    : 'N/A'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
