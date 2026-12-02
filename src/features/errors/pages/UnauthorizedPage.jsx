import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/Button';

export default function UnauthorizedPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
      <div className="flex size-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
        <ShieldAlert className="size-7" aria-hidden="true" />
      </div>
      <h1 className="font-display text-2xl font-bold">You do not have access</h1>
      <p className="max-w-sm text-muted-foreground">
        Your account is not allowed to open this page. Ask an administrator if you need access.
      </p>
      <Button asChild variant="outline">
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  );
}
