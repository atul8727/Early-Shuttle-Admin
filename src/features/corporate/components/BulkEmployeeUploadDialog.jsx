import { FileSpreadsheet, Route as RouteIcon, Ticket, Upload, Users } from 'lucide-react';
import { useRef, useState } from 'react';
import { toast } from 'sonner';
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
  SegmentedTabs,
  SegmentedTabsList,
  SegmentedTabsTrigger,
} from '@/components/ui/SegmentedTabs';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';

const MODES = [
  {
    id: 'onboard',
    label: 'Onboard',
    icon: Users,
    description: 'Bulk onboard employees for this organization.',
  },
  {
    id: 'routes',
    label: 'Assign Routes',
    icon: RouteIcon,
    description: 'Bulk assign routes to employees by email.',
  },
  {
    id: 'passes',
    label: 'Assign Passes',
    icon: Ticket,
    description: 'Bulk assign passes to employees by email.',
  },
];

function formatResultItem(mode, item) {
  if (mode === 'onboard' || typeof item !== 'object' || item === null) {
    return typeof item === 'string' ? item : JSON.stringify(item);
  }
  const entries = Object.entries(item);
  if (entries.length === 1 && Array.isArray(entries[0][1])) {
    const [email, list] = entries[0];
    const label = mode === 'routes' ? 'Routes' : 'Passes';
    return `Email: ${email}, ${label}: ${list.join(', ') || 'None'}`;
  }
  return JSON.stringify(item);
}

/**
 * Bulk CSV/Excel upload dialog supporting E7 (Onboard), E10 (Routes), and E11 (Passes).
 */
export function BulkEmployeeUploadDialog({
  open,
  onOpenChange,
  initialMode = 'onboard',
  organizationId,
  onSuccess,
}) {
  const [mode, setMode] = useState(initialMode);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [logs, setLogs] = useState([]);
  const fileInputRef = useRef(null);

  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];

  const resetForm = () => {
    setFile(null);
    setLogs([]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleModeChange = (nextMode) => {
    setMode(nextMode);
    resetForm();
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error('Please select a file to upload.');
      return;
    }

    setUploading(true);
    try {
      let response;
      if (mode === 'onboard') {
        response = await corporateService.bulkOnboardEmployees(file, organizationId);
      } else if (mode === 'routes') {
        response = await corporateService.bulkAssignRoutes(file);
      } else {
        response = await corporateService.bulkAssignPasses(file);
      }

      const items = Array.isArray(response?.data) ? response.data : [];
      setLogs(items);
      toast.success(response?.message || 'File processed successfully.');
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!uploading) {
          if (!next) resetForm();
          onOpenChange(next);
        }
      }}
    >
      <DialogContent className="max-w-lg gap-5 p-6">
        <DialogHeader>
          <DialogTitle>Bulk Upload CSV</DialogTitle>
          <DialogDescription>{activeMode.description}</DialogDescription>
        </DialogHeader>

        <SegmentedTabs value={mode} onValueChange={handleModeChange}>
          <SegmentedTabsList className="grid grid-cols-3">
            {MODES.map((item) => {
              const Icon = item.icon;
              return (
                <SegmentedTabsTrigger key={item.id} value={item.id} className="h-9 text-xs sm:text-sm">
                  <Icon />
                  {item.label}
                </SegmentedTabsTrigger>
              );
            })}
          </SegmentedTabsList>
        </SegmentedTabs>

        <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed border-input bg-muted/25 p-6 text-center transition-colors hover:border-primary hover:bg-primary-soft/35">
          <span className="flex size-11 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary-text">
            <FileSpreadsheet className="size-5" />
          </span>
          <span className="text-sm font-semibold text-foreground">
            {file ? file.name : 'Choose a CSV or Excel file'}
          </span>
          <span className="text-xs text-muted-foreground">
            Supported formats: .csv, .xlsx, .xls
          </span>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="sr-only"
            onChange={(event) => {
              const selected = event.target.files?.[0] ?? null;
              setFile(selected);
              setLogs([]);
            }}
          />
        </label>

        {logs.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Upload Results ({logs.length})
            </p>
            <div className="scrollbar-thin max-h-40 space-y-1.5 overflow-y-auto rounded-control border border-border bg-muted/30 p-3 font-mono text-xs text-foreground">
              {logs.map((item, idx) => (
                <p key={idx} className="break-words">
                  {formatResultItem(mode, item)}
                </p>
              ))}
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => {
              resetForm();
              onOpenChange(false);
            }}
            disabled={uploading}
          >
            Close
          </Button>
          <Button variant="primary" loading={uploading} onClick={handleUpload}>
            <Upload />
            Upload & Process
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
