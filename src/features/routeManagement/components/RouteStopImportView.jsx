import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { downloadBlob } from '@/utils/downloadBlob';

const MAX_CSV_BYTES = 5 * 1024 * 1024;
const MAX_PREVIEW_ROWS = 3;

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

function parseCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  cells.push(current.trim());
  return cells;
}

/** Parses sample CSV text (or JSON-wrapped CSV) into headers, preview rows, and optional comment notes. */
export function parseSampleCsv(rawText) {
  const text = String(rawText ?? '').replace(/^\uFEFF/, '').trim();
  if (!text) return { headers: [], rows: [], notes: [] };

  let csvText = text;
  const extraNotes = [];

  if (text.startsWith('{')) {
    try {
      const parsed = JSON.parse(text);
      const inner = parsed?.data ?? parsed;
      if (typeof inner === 'string') {
        csvText = inner;
      } else if (typeof inner?.csv === 'string') {
        csvText = inner.csv;
      }
      if (Array.isArray(inner?.notes)) {
        inner.notes.forEach((n) => {
          if (typeof n === 'string' && n.trim()) extraNotes.push(n.trim());
        });
      }
    } catch {
      // Not valid JSON; treat as CSV below.
    }
  }

  const lines = csvText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const commentLines = [];
  const dataLines = [];
  lines.forEach((line) => {
    if (line.startsWith('#')) {
      const note = line.replace(/^#+\s*/, '').trim();
      if (note) commentLines.push(note);
    } else {
      dataLines.push(line);
    }
  });

  if (dataLines.length === 0) {
    return { headers: [], rows: [], notes: [...extraNotes, ...commentLines] };
  }

  const headers = parseCsvLine(dataLines[0]).filter((h) => h.length > 0);
  const rows = dataLines.slice(1, 1 + MAX_PREVIEW_ROWS).map(parseCsvLine);

  return { headers, rows, notes: [...extraNotes, ...commentLines] };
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
      message:
        typeof response === 'string' && response.trim() ? response.trim() : 'Import completed.',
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
      if (entry.status !== undefined && String(entry.status).toUpperCase() !== 'SUCCESS') {
        return true;
      }
      return false;
    });
  } else if (Array.isArray(rawData)) {
    rawFailed = rawData.filter((entry) => {
      if (!entry || typeof entry !== 'object') return false;
      if (entry.success === false || entry.error) return true;
      if (entry.status !== undefined && String(entry.status).toUpperCase() !== 'SUCCESS') {
        return true;
      }
      return false;
    });
  }

  const failedRows = rawFailed.map(formatFailedRow).filter(Boolean);

  return { message, counts, failedRows };
}

/**
 * Shared CSV bulk-import page layout used by RouteImportPage and StopImportPage.
 */
export function RouteStopImportView({
  backTo,
  backLabel,
  title,
  description,
  sampleFilename = 'sample.csv',
  onDownloadSample,
  onExportStops,
  onUpload,
}) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);

  const [sampleBlob, setSampleBlob] = useState(null);
  const [samplePreview, setSamplePreview] = useState({ headers: [], rows: [], notes: [] });
  const [sampleLoading, setSampleLoading] = useState(false);
  const [sampleDownloading, setSampleDownloading] = useState(false);
  const [sampleError, setSampleError] = useState('');
  const [exportingStops, setExportingStops] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);

  const fileInputRef = useRef(null);
  const onDownloadSampleRef = useRef(onDownloadSample);
  const busy = uploading || sampleDownloading;

  useEffect(() => {
    onDownloadSampleRef.current = onDownloadSample;
  }, [onDownloadSample]);

  useEffect(() => {
    const fetchSample = onDownloadSampleRef.current;
    if (!fetchSample) return undefined;
    const controller = new AbortController();
    let active = true;
    setSampleLoading(true);
    setSampleError('');

    fetchSample({ signal: controller.signal })
      .then(async (blob) => {
        if (!active || !(blob instanceof Blob)) return;
        setSampleBlob(blob);
        const text = await blob.text();
        if (!active) return;
        setSamplePreview(parseSampleCsv(text));
      })
      .catch((err) => {
        if (!active || controller.signal.aborted) return;
        setSampleError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setSampleLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  const resetInputElement = () => {
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownloadSample = async () => {
    if (sampleDownloading || !onDownloadSample) return;
    setSampleDownloading(true);
    setSampleError('');
    try {
      let blob = sampleBlob;
      if (!(blob instanceof Blob)) {
        blob = await onDownloadSample();
        setSampleBlob(blob);
        const text = await blob.text();
        setSamplePreview(parseSampleCsv(text));
      }
      downloadBlob(blob, sampleFilename);
      toast.success('Sample CSV downloaded.');
    } catch (err) {
      const msg = getErrorMessage(err);
      setSampleError(msg);
      toast.error(msg);
    } finally {
      setSampleDownloading(false);
    }
  };

  const handleExportStopsClick = async () => {
    if (!onExportStops || exportingStops) return;
    setExportingStops(true);
    try {
      await onExportStops();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setExportingStops(false);
    }
  };

  const handleSelectFile = (selectedFile) => {
    if (busy || !selectedFile) return;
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
    if (busy) return;
    setFile(null);
    setValidationError('');
    setUploadError('');
    setResult(null);
    resetInputElement();
  };

  const handleUpload = async () => {
    if (busy) return;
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
    } catch (err) {
      setResult(null);
      setUploadError(getErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const hasPreview = samplePreview.headers.length > 0;

  return (
    <PageContainer className="max-w-4xl">
      <div>
        <Button asChild variant="outline" size="sm">
          <Link to={backTo}>
            <ArrowLeft />
            {backLabel}
          </Link>
        </Button>
      </div>

      <PageHeader title={title} description={description} />

      <Card>
        <CardContent className="space-y-4 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-primary/25 bg-primary-soft text-primary-text">
                <Upload className="size-4" />
              </span>
              <h2 className="font-display text-base font-semibold text-foreground">Upload CSV</h2>
            </div>

            <Button
              type="button"
              size="sm"
              variant="outline"
              loading={sampleDownloading}
              disabled={busy}
              onClick={handleDownloadSample}
            >
              <Download />
              Download sample
            </Button>
          </div>

          {!file ? (
            <label
              onDragEnter={(event) => {
                event.preventDefault();
                if (!busy) setDragActive(true);
              }}
              onDragOver={(event) => {
                event.preventDefault();
                if (!busy) setDragActive(true);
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
                'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-4 py-9 text-center transition-colors',
                dragActive
                  ? 'border-primary bg-primary-soft/50'
                  : 'border-input bg-muted/20 hover:border-primary hover:bg-primary-soft/30',
                busy && 'pointer-events-none opacity-60',
              )}
            >
              <span className="flex size-11 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary-text">
                <FileSpreadsheet className="size-5" />
              </span>
              <span className="text-sm font-semibold text-foreground">
                Click to choose a file or drag and drop here
              </span>
              <span className="text-xs text-muted-foreground">
                CSV only · Max 5 MB · 500 rows
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                disabled={busy}
                className="sr-only"
                onChange={(event) => {
                  const selected = event.target.files?.[0] ?? null;
                  handleSelectFile(selected);
                }}
              />
            </label>
          ) : (
            <div className="flex items-center justify-between gap-3 rounded-control border border-border bg-muted/25 px-4 py-3.5">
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
                disabled={busy}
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

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="min-w-0 flex-1 text-xs text-muted-foreground">
              {hasPreview ? (
                <>
                  <span className="font-semibold text-foreground">Required: </span>
                  <span className="font-mono break-all">{samplePreview.headers.join(', ')}</span>
                </>
              ) : sampleLoading ? (
                'Loading required columns from sample template...'
              ) : (
                'Download the sample CSV to check required columns.'
              )}
            </p>

            <Button
              type="button"
              variant="primary"
              disabled={!file || busy}
              loading={uploading}
              onClick={handleUpload}
            >
              <Upload />
              {uploading ? 'Uploading...' : 'Upload'}
            </Button>
          </div>

          <div className="border-t border-border pt-3">
            <button
              type="button"
              aria-expanded={instructionsOpen}
              onClick={() => setInstructionsOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <ChevronRight
                className={cn('size-3.5 transition-transform', instructionsOpen && 'rotate-90')}
              />
              View instructions
            </button>

            {instructionsOpen ? (
              <div className="mt-3 space-y-3 rounded-control border border-border bg-muted/20 p-3.5 text-xs text-muted-foreground">
                <ul className="list-disc space-y-1.5 pl-4">
                  <li>
                    Download the sample CSV and replace the sample row(s) with your own records
                    while keeping the column headers unchanged.
                  </li>
                  {onExportStops ? (
                    <li className="flex flex-wrap items-center gap-1.5">
                      <span>Get stop IDs from</span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        loading={exportingStops}
                        disabled={exportingStops || busy}
                        onClick={handleExportStopsClick}
                        className="h-6 px-2 text-[11px]"
                      >
                        <Download className="size-3" />
                        Export Stops
                      </Button>
                      <span>before filling stop ID columns.</span>
                    </li>
                  ) : null}
                  {samplePreview.notes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                  <li>Only `.csv` files under 5 MB (up to 500 rows) are supported.</li>
                </ul>

                {sampleError ? (
                  <p
                    role="alert"
                    className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive"
                  >
                    <AlertCircle className="mt-0.5 size-3.5 shrink-0" />
                    <span>{sampleError}</span>
                  </p>
                ) : hasPreview ? (
                  <div className="scrollbar-thin max-h-40 overflow-auto rounded-control border border-border bg-card">
                    <table className="w-full border-collapse text-left font-mono text-[11px]">
                      <thead className="bg-muted/60 text-muted-foreground">
                        <tr>
                          {samplePreview.headers.map((header) => (
                            <th
                              key={header}
                              className="border-b border-border px-2.5 py-1.5 font-semibold whitespace-nowrap"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {samplePreview.rows.map((row, rowIdx) => (
                          <tr key={rowIdx} className="border-b border-border/60 last:border-b-0">
                            {samplePreview.headers.map((_, colIdx) => (
                              <td
                                key={colIdx}
                                className="px-2.5 py-1.5 text-foreground whitespace-nowrap"
                              >
                                {row[colIdx] ?? ''}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {result ? (
            <div className="space-y-3 rounded-control border border-border bg-muted/20 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2 text-sm font-medium text-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary-text" />
                  <span>{result.message}</span>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link to={backTo}>{backLabel}</Link>
                </Button>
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
                  <div className="scrollbar-thin max-h-44 space-y-1.5 overflow-y-auto rounded-control border border-destructive/30 bg-card p-2.5 text-xs text-foreground">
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
        </CardContent>
      </Card>
    </PageContainer>
  );
}
