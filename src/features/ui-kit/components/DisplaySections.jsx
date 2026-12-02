import { Bus, CalendarCheck, MapPinned, Users } from 'lucide-react';
import { StatCard } from '@/components/data-display/StatCard';
import { StatusBadge } from '@/components/data-display/StatusBadge';
import { Alert } from '@/components/feedback/Alert';
import { EmptyState } from '@/components/feedback/EmptyState';
import { ErrorState } from '@/components/feedback/ErrorState';
import { LoadingState } from '@/components/feedback/LoadingState';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Spinner } from '@/components/feedback/Spinner';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';
import { Progress } from '@/components/ui/Progress';
import { Separator } from '@/components/ui/Separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { Sample } from './Section';

export function BadgesSection() {
  return (
    <>
      <Sample label="Badges" className="flex flex-wrap gap-2">
        {[
          'neutral',
          'primary',
          'accent',
          'success',
          'warning',
          'destructive',
          'info',
          'outline',
        ].map((variant) => (
          <Badge key={variant} variant={variant}>
            {variant}
          </Badge>
        ))}
      </Sample>
      <Sample label="Status badges (one mapping for every table)" className="flex flex-wrap gap-2">
        {['active', 'pending', 'scheduled', 'completed', 'inactive', 'expired', 'cancelled'].map(
          (status) => (
            <StatusBadge key={status} status={status} />
          ),
        )}
      </Sample>
      <div className="grid gap-6 sm:grid-cols-3">
        <Sample label="Avatar" className="flex items-center gap-3">
          <Avatar initials="AV" />
          <Avatar initials="ES" className="size-11" />
        </Sample>
        <Sample label="Progress" className="space-y-3">
          <Progress value={35} />
          <Progress value={80} />
        </Sample>
        <Sample label="Spinner and separator" className="space-y-3">
          <div className="flex items-center gap-3">
            <Spinner className="size-5 text-primary-text" />
            <span className="text-sm text-muted-foreground">Working</span>
          </div>
          <Separator />
        </Sample>
      </div>
      <Sample label="Skeleton" className="space-y-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-1/2" />
      </Sample>
    </>
  );
}

export function CardsSection() {
  return (
    <>
      <Sample
        label="Stat cards (hover changes background and border)"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        <StatCard
          label="Active riders"
          value="1,284"
          icon={Users}
          tone="primary"
          hint="Sample value"
        />
        <StatCard
          label="Trips today"
          value="96"
          icon={MapPinned}
          tone="accent"
          hint="Sample value"
        />
        <StatCard
          label="Bookings"
          value="742"
          icon={CalendarCheck}
          tone="info"
          hint="Sample value"
        />
        <StatCard label="Vehicles" value="38" icon={Bus} tone="success" hint="Sample value" />
      </Sample>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Flat card</CardTitle>
            <CardDescription>Border and background only, no shadow.</CardDescription>
          </CardHeader>
          <CardContent>Use cards to group related content on a page.</CardContent>
          <CardFooter className="justify-end">
            <Button variant="outline" size="sm">
              Cancel
            </Button>
            <Button size="sm">Save</Button>
          </CardFooter>
        </Card>
        <Card interactive className="p-5">
          <CardTitle>Interactive card</CardTitle>
          <CardDescription className="mt-1">
            Hover it: the background and border change.
          </CardDescription>
        </Card>
      </div>
    </>
  );
}

export function TabsAlertsSection() {
  return (
    <>
      <Sample label="Tabs">
        <Tabs defaultValue="one">
          <TabsList>
            <TabsTrigger value="one">Overview</TabsTrigger>
            <TabsTrigger value="two">Activity</TabsTrigger>
            <TabsTrigger value="three">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="one" className="text-sm text-muted-foreground">
            Overview content.
          </TabsContent>
          <TabsContent value="two" className="text-sm text-muted-foreground">
            Activity content.
          </TabsContent>
          <TabsContent value="three" className="text-sm text-muted-foreground">
            Settings content.
          </TabsContent>
        </Tabs>
      </Sample>
      <Sample label="Alerts" className="grid gap-3 md:grid-cols-2">
        <Alert variant="info" title="Heads up">
          A short message that explains something.
        </Alert>
        <Alert variant="success" title="Saved">
          Your changes are saved.
        </Alert>
        <Alert variant="warning" title="Check this">
          Something needs your attention.
        </Alert>
        <Alert variant="destructive" title="Could not save">
          Say what went wrong and how to fix it.
        </Alert>
      </Sample>
    </>
  );
}

export function StatesSection() {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card>
        <EmptyState
          title="No routes yet"
          description="Add your first route to get started."
          action={<Button size="sm">Add route</Button>}
        />
      </Card>
      <Card>
        <ErrorState
          title="Could not load routes"
          message="Check your connection and try again."
          onRetry={() => {}}
        />
      </Card>
      <Card>
        <LoadingState label="Loading routes" />
      </Card>
    </div>
  );
}
