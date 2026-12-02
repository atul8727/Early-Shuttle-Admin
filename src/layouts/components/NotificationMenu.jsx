import { Bell, BellOff } from 'lucide-react';
import { IconButton } from '@/components/ui/IconButton';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';

/** Shell only. Notifications are not wired to the backend yet, so it always shows the empty state. */
export function NotificationMenu() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <IconButton label="Notifications" tooltip={false}>
          <Bell className="size-[18px]" />
        </IconButton>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0">
        <div className="border-b border-border px-4 py-3">
          <p className="font-display text-sm font-semibold">Notifications</p>
        </div>
        <div className="flex flex-col items-center px-6 py-8 text-center">
          <div className="mb-3 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <BellOff className="size-5" aria-hidden="true" />
          </div>
          <p className="text-sm font-medium">You are all caught up</p>
          <p className="mt-1 text-sm text-muted-foreground">New alerts will appear here.</p>
        </div>
      </PopoverContent>
    </Popover>
  );
}
