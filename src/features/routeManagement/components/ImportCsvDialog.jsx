import { AlertCircle, CheckCircle2, FileSpreadsheet, Upload, X } from 'lucide-react';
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
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';

const MAX_CSV_BYTES = 5 * 1024 * 1024;

const COUNT_FIELDS = [
  ['total', 'Total'],
  ['successful', 'Successful'],
  ['success_count', 'Successful'],
  ['created', 'Created'],
  ['updated', 'Updated'],
  ['imported', 'Imported'],
  ['skipped', 'Skipped'],
  ['failed', 'Failed'],
  ['failed_count', 'Failed'],
];

function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateCsvFile(file) {
  if (!file) return 'Please select a CSV file to upload.';
  const fileName = String(file.name ?? '').toLowerCase();
  if (!fileName.endsWith('.csv')) return 'Only .csv files are supported.';
  if (!(Number(file.size) > 0)) return 'The selected CSV file is empty.';
  if (Number(file.size) >= MAX_CSV_BYTES) return 'File size must be under 5 MB.';
  return '';
}

function formatFailedRow(item) {
  if (item === null || item === undefined) return null;
  if (typeof item !== 'object') {
    const text = String(item).trim();
    return text ? { row: null, message: text } : null;
  }
  const row =
    item.row ??
    item.rowNumber ??
    item.row_number ??
    item.line ??
    (typeof item.index === 'number' ? item.index + 1 : null);
  const rawMessage = item.message ?? item.error ?? item.reason ?? item.detail;
  const message =
    typeof rawMessage === 'string' && rawMessage.trim()
      ? rawMessage.trim()
      : rawMessage !== undefined && rawMessage !== null
        ? String(rawMessage)
        : JSON.stringify(item);
  return { row, message };
}

export function normalizeImportResult(response) {
  if (!response || typeof response !== 'object') {
    return {
      message: typeof response === 'string' && response.trim() ? response.trim() : 'Import completed.',
      counts: [],
      failedRows: [],
    };
  }

  const rawData = response.data;
  const payload =
    rawData && typeof rawData === 'object' && !Array.isArray(rawData) ? rawData : response;

  const message =
    (typeof response.message === 'string' && response.message.trim()) ||
    (typeof payload?.message === 'string' && payload.message.trim()) ||
    'Import completed.';

  const seenLabels = new Set();
  const counts = [];
  if (payload && typeof payload === 'object') {
    COUNT_FIELDS.forEach(([key, label]) => {
      if (seenLabels.has(label)) return;
      const rawValue = payload[key];
      if (rawValue === undefined || rawValue === null || rawValue === '') return;
      const num = Number(rawValue);
      if (!Number.isFinite(num)) return;
      seenLabels.add(label);
      counts.push({ key, label, value: num });
    });
  }

  let rawFailed = [];
  if (Array.isArray(payload?.errors)) {
    rawFailed = payload.errors;
  } else if (Array.isArray(payload?.failed_rows)) {
    rawFailed = payload.failed_rows;
  } else if (Array.isArray(payload?.failedRows)) {
    rawFailed = payload.failedRows;
  } else if (Array.isArray(payload?.results)) {
    rawFailed = payload.results.filter((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      if (entry.success === false || entry.error) return true;
      if (entry.status !== undefined && String(entry.status).toUpperCase() !== 'SUCCESS') return true;
      return false;
    });
  } else if (Array.isArray(rawData)) {
    rawFailed = rawData.filter((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      if (entry.success === false || entry.error) return true;
      if (entry.status !== undefined && String(entry.status).toUpperCase() !== 'SUCCESS') return true;
      return false;
    });
  }

  const failedRows = rawFailed.map(formatFailedRow).filter(Boolean);

  return { message, counts, failedRows };
}

/**
 * Shared CSV import modal for Route Management tabs (Routes and Stops).
 */
export function ImportCsvDialog({ open, onOpenChange, title, onUpload, onSuccess }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);

  const resetInputElement = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const resetAll = () => {
    setFile(null);
    setDragActive(false);
    setValidationError('');
    setUploadError('');
    setResult(null);
    resetInputElement();
  };

  const handleSelectFile = (selectedFile) => {
    if (uploading || !selectedFile) return;
    setUploadError('');
    setResult(null);
    const error = validateCsvFile(selectedFile);
    if (error) {
      setFile(null);
      setValidationError(error);
      resetInputElement();
      return;
    }
    setValidationError('');
    setFile(selectedFile);
  };

  const handleClearFile = () => {
    if (uploading) return;
    setFile(null);
    setValidationError('');
    setUploadError('');
    setResult(null);
    resetInputElement();
  };

  const handleUpload = async () => {
    if (uploading) return;
    const error = validateCsvFile(file);
    if (error) {
      setValidationError(error);
      return;
    }

    setUploading(true);
    setUploadError('');
    try {
      const response = await onUpload(file);
      const normalized = normalizeImportResult(response);
      setResult(normalized);
      toast.success(normalized.message);
      onSuccess?.();
    } catch (err) {
      setResult(null);
      setUploadError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleOpenChange = (nextOpen) => {
    if (uploading) return;
    if (!nextOpen) resetAll();
    onOpenChange?.(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="max-w-lg gap-5 p-6"
        hideClose={uploading}
        onEscapeKeyDown={(event) => {
          if (uploading) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (uploading) event.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Use a CSV with the same columns as the exported file.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          {!file ? (
            <label
              onDragEnter={(event) => {
                event.preventDefault();
                if (!uploading) setDragActive(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (!uploading) setDragActive(true);
              }}
              onDragLeave={(event) => {
                event.preventDefault();
                setDragActive(false);
              }}
              onDrop={(event) => {
                event.preventDefault();
                setDragActive(false);
                const dropped = event.dataTransfer?.files?.[0] ?? null;
                handleSelectFile(dropped);
              }}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed p-6 text-center transition-colors',
                dragActive
                  ? 'border-primary bg-primary-soft/50'
                  : 'border-input bg-muted/25 hover:border-primary hover:bg-primary-soft/35',
                uploading && 'pointer-events-none opacity-60',
              )}
            >
              <span className="flex size-11 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary-text">
                <FileSpreadsheet className="size-5" />
              </span>
              <span className="text-sm font-semibold text-foreground">
                Drop your CSV file here or click to browse
              </span>
              <span className="text-xs text-muted-foreground">
                Supported format: .csv (under 5 MB)
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                disabled={uploading}
                className="sr-only"
                onChange={(event) => {
                  const selected = event.target.files?.[0] ?? null;
                  handleSelectFile(selected);
                }}
              />
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-muted/25 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary-soft text-primary-text">
                  <FileSpreadsheet className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{formatFileSize(file.size)}</p>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={uploading}
                onClick={handleClearFile}
              >
                <X />
                Remove
              </Button>
            </div>
          )}

          {validationError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{validationError}</span>
            </p>
          ) : null}

          {uploadError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{uploadError}</span>
            </p>
          ) : null}

          {result ? (
            <div className="space-y-3 rounded-control border border-border bg-muted/20 p-3.5">
              <div className="flex items-start gap-2 text-sm font-medium text-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary-text" />
                <span>{result.message}</span>
              </div>

              {result.counts.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.counts.map((item) => (
                    <span
                      key={item.key}
                      className={cn(
                        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-semibold',
                        item.label === 'Failed' && item.value > 0
                          ? 'border-destructive/40 bg-destructive/10 text-destructive'
                          : 'border-border bg-card text-foreground',
                      )}
                    >
                      <span className="text-muted-foreground">{item.label}:</span>
                      <span>{item.value}</span>
                    </span>
                  ))}
                </div>
              ) : null}

              {result.failedRows.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-destructive">
                    Failed Rows ({result.failedRows.length})
                  </p>
                  <div className="scrollbar-thin max-h-40 space-y-1.5 overflow-y-auto rounded-control border border-destructive/30 bg-card p-2.5 text-xs text-foreground">
                    {result.failedRows.map((entry, idx) => (
                      <p key={idx} className="break-words">
                        {entry.row !== null && entry.row !== undefined ? (
                          <span className="font-semibold text-destructive">Row {entry.row}: </span>
                        ) : null}
                        <span>{entry.message}</span>
                      </p>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => handleOpenChange(false)}
            disabled={uploading}
          >
            Close
          </Button>
          <Button
            type="button"
            variant="primary"
            disabled={!file}
            loading={uploading}
            onClick={handleUpload}
          >
            <Upload />
            {uploading ? 'Uploading...' : 'Upload CSV'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
