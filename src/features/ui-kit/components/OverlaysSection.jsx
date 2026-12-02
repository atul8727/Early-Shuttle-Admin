import { useState } from 'react';
import { Bell, ChevronDown, LogOut, Settings, User } from 'lucide-react';
import { toast } from 'sonner';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PageHeader } from '@/components/common/PageHeader';
import { ConfirmationDialog } from '@/components/feedback/ConfirmationDialog';
import { Button } from '@/components/ui/Button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/Sheet';
import { Tooltip } from '@/components/ui/Tooltip';
import { Sample } from './Section';

export function OverlaysSection() {
  const [dialog, setDialog] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [sheet, setSheet] = useState(false);

  return (
    <>
      <Sample
        label="Overlays (they open in the current app theme)"
        className="flex flex-wrap items-center gap-3"
      >
        <Button variant="outline" onClick={() => setDialog(true)}>
          Open dialog
        </Button>
        <Button variant="outline" onClick={() => setConfirm(true)}>
          Confirmation
        </Button>
        <Button variant="outline" onClick={() => setSheet(true)}>
          Side sheet
        </Button>

        <Popover>
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Bell /> Popover
            </Button>
          </PopoverTrigger>
          <PopoverContent>
            <p className="font-display text-sm font-semibold">Popover</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Small panel anchored to its button.
            </p>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline">
              Dropdown <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            <DropdownMenuLabel>Account</DropdownMenuLabel>
            <DropdownMenuItem>
              <User /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive>
              <LogOut /> Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <Tooltip content="Tooltip text">
          <Button variant="ghost">Hover for tooltip</Button>
        </Tooltip>
      </Sample>

      <Sample label="Toasts" className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => toast.success('Route saved.')}>
          Success
        </Button>
        <Button variant="secondary" onClick={() => toast.error('Could not save the route.')}>
          Error
        </Button>
        <Button variant="secondary" onClick={() => toast.warning('This route has no stops.')}>
          Warning
        </Button>
        <Button variant="secondary" onClick={() => toast.info('Sync started.')}>
          Info
        </Button>
      </Sample>

      <Sample label="Page header and breadcrumbs">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Operations' },
            { label: 'Routes' },
          ]}
          className="mb-3"
        />
        <PageHeader
          title="Routes"
          description="Shuttle routes and their stops."
          actions={<Button>Add route</Button>}
        />
      </Sample>

      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Dialog title</DialogTitle>
            <DialogDescription>
              Dialogs trap focus, close on Escape and scroll inside on small screens.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => setDialog(false)}>Save changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this route?"
        description="Riders will no longer see it. This cannot be undone."
        confirmLabel="Delete route"
        destructive
        onConfirm={() => {
          setConfirm(false);
          toast.success('Route deleted.');
        }}
      />

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="right" className="p-6">
          <SheetTitle className="font-display text-lg font-semibold">Side sheet</SheetTitle>
          <SheetDescription className="mt-1 text-sm text-muted-foreground">
            Use it for detail and edit panels.
          </SheetDescription>
        </SheetContent>
      </Sheet>
    </>
  );
}
