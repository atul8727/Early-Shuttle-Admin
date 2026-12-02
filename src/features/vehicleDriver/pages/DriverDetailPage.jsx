import { format } from 'date-fns';
import { ArrowLeft, Circle, Pencil, Star } from 'lucide-react';
import { Link, useParams } from 'react-router';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import { useDriver } from '@/hooks/vehicleDriver/useDriver';
import { ROUTES } from '@/routes/routeConfig';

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

export default function DriverDetailPage() {
  const { driverId } = useParams();
  const { data: driver, loading, error, refresh } = useDriver(driverId);

  if (loading) return <LoadingState label="Loading driver details" />;
  if (error) {
    return (
      <PageContainer>
        <ErrorState title="Could not load this driver" message={error} onRetry={refresh} />
      </PageContainer>
    );
  }

  return (
    <PageContainer className="max-w-6xl">
      <PageHeader
        title={driver.fullName || 'N/A'}
        description="Driver profile, KYC documents, and trip summary."
        actions={
          <>
            <Button asChild variant="outline">
              <Link to={`${ROUTES.vehicles}?tab=drivers`}>
                <ArrowLeft />
                Back to drivers
              </Link>
            </Button>
            <Button asChild>
              <Link to={`/drivers/${driver.id}/edit`}>
                <Pencil />
                Edit driver
              </Link>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <Card>
          <CardHeader>
            <CardTitle>Driver information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-x-8 md:grid-cols-2">
            <Detail label="Driver ID">
              <CopyableText value={driver.id} maxLength={12} label="Driver ID" />
            </Detail>
            <Detail label="Full name">{driver.fullName || 'N/A'}</Detail>
            <Detail label="Phone number">{driver.phoneNumber || 'N/A'}</Detail>
            <Detail label="License number">{driver.licenseNumber || 'N/A'}</Detail>
            <Detail label="Experience">
              {driver.experience !== null ? `${driver.experience} yrs` : 'N/A'}
            </Detail>
            <Detail label="Login PIN">{driver.pin || 'N/A'}</Detail>
            <Detail label="Aadhaar number">{driver.aadhaarNumber || 'N/A'}</Detail>
            <Detail label="PAN number">{driver.panNumber || 'N/A'}</Detail>
            <Detail label="Full address">{driver.address || 'N/A'}</Detail>
            <Detail label="Last active">{formatDateTime(driver.lastActiveAt)}</Detail>
            <Detail label="Created at">{formatDateTime(driver.createdAt)}</Detail>
            <Detail label="Updated at">{formatDateTime(driver.updatedAt)}</Detail>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Account status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3">
                <Badge variant={driver.isActive ? 'success' : 'neutral'}>
                  {driver.isActive ? 'Active' : 'Inactive'}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {driver.isActive
                    ? 'This driver account is active.'
                    : 'This driver account is currently disabled.'}
                </span>
              </div>
              <div className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Circle
                  className={`size-2 fill-current ${
                    driver.isOnline ? 'text-success' : 'text-muted-foreground'
                  }`}
                />
                {driver.isOnline ? 'Online now' : 'Offline'}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-3">
              <div className="rounded-control border border-border bg-muted/40 p-4">
                <p className="text-sm text-muted-foreground">Total trips</p>
                <p className="mt-1 font-display text-2xl font-bold">{driver.totalTrips ?? 0}</p>
              </div>
              <div className="rounded-control border border-border bg-muted/40 p-4">
                <p className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Star className="size-3.5 text-accent" />
                  Rating
                </p>
                <p className="mt-1 font-display text-2xl font-bold">
                  {driver.rating !== null ? driver.rating : 'N/A'}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  );
}
