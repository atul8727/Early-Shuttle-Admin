import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';

/** "Nothing here yet" panel. Always say what the person can do next via `action`. */
export function EmptyState({ icon: Icon = Inbox, title, description, action, className }) {
  return (
    <div
      className={cn('flex flex-col items-center justify-center px-6 py-12 text-center', className)}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary-text">
        <Icon className="size-6" aria-hidden="true" />
      </div>
      <h3 className="font-display text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
