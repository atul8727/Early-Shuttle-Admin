import { format, isValid, parseISO } from 'date-fns';
import { Calendar, Mail, Moon, Sun, Sunrise } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { useAuth } from '@/hooks/auth/useAuth';
import { getUserDisplay } from '@/utils/auth/userDisplay';

function getGreeting(hour) {
  if (hour < 12) {
    return { text: 'Good morning', Icon: Sunrise };
  }
  if (hour < 17) {
    return { text: 'Good afternoon', Icon: Sun };
  }
  return { text: 'Good evening', Icon: Moon };
}

function formatCreatedDate(value) {
  if (!value) return null;
  const parsed = typeof value === 'string' ? parseISO(value) : new Date(value);
  return isValid(parsed) ? format(parsed, 'dd MMM yyyy') : null;
}

export function AdminWelcomeCard() {
  const { user } = useAuth();
  const { name, email, label, initials } = getUserDisplay(user);

  const now = new Date();
  const { text: greeting, Icon: GreetingIcon } = getGreeting(now.getHours());
  const todayLabel = format(now, 'EEE, dd MMM yyyy');
  const createdDate = formatCreatedDate(user?.createdAt);
  const displayName = name || label;

  return (
    <Card className="relative overflow-hidden border-primary/25 bg-card px-4 py-3 shadow-sm sm:px-5 sm:py-3.5">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-2/5 bg-gradient-to-l from-primary-soft/45 via-primary-soft/15 to-transparent"
      />

      <div className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3.5">
          <Avatar
            initials={initials}
            className="size-11 shrink-0 border border-primary/35 bg-primary-soft text-sm font-semibold text-primary-text"
          />

          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary-text">
                <GreetingIcon className="h-3 w-3" aria-hidden="true" />
                {greeting}
              </span>
              {displayName && (
                <h2 className="truncate text-base font-bold tracking-tight text-foreground sm:text-lg">
                  {displayName}
                </h2>
              )}
            </div>

            {email && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Mail className="h-3.5 w-3.5 shrink-0 text-primary-text" aria-hidden="true" />
                <span className="truncate">{email}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background/70 px-2.5 py-1 font-medium text-foreground">
            <Calendar className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
            <span>{todayLabel}</span>
          </div>
          {createdDate && (
            <span className="rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1 text-muted-foreground">
              Since <span className="font-medium text-foreground">{createdDate}</span>
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
