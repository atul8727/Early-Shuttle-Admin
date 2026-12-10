import {
  AlertCircle,
  CheckCircle2,
  Coins,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useDeferredValue, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Can } from '@/components/common/Can';
import { DataTable } from '@/components/data-display/DataTable';
import { Pagination } from '@/components/data-display/Pagination';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { CopyableText } from '@/components/ui/CopyableText';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import {
  CREDIT_RIDE_ACCEPT_ATTR,
  CREDIT_RIDE_CSV_EXAMPLE,
  CREDIT_RIDE_PAGE_SIZE,
  PRE_BOOKING_RESULT_STATUS_OPTIONS,
} from '@/config/bulkBooking/bulkBooking.config';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { downloadBlob, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import {
  buildCreditRideResultsCsv,
  getCreditRideResultsFilename,
  normalizeBulkCreditRideResponse,
} from '@/services/bulkBooking/bulkBooking.mapper';
import { bulkBookingService } from '@/services/bulkBooking/bulkBooking.service';
import { formatFileSize, validateCreditRideFile } from '@/utils/bulkBooking/bulkBooking.schemas';

function resolveBulkErrorMessage(error) {
  if (typeof error?.data?.message === 'string' && error.data.message.trim()) {
    return error.data.message;
  }
  if (error?.isForbidden && error?.message) {
    return error.message;
  }
  if (error?.isNetworkError && error?.message) {
    return error.message;
  }
  if (error?.status >= 200 && error?.status < 300) {
    return 'Bulk credit ride assignment failed.';
  }
  return 'Unable to process credit ride file.';
}

export function BulkCreditRidePanel() {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bulkResult, setBulkResult] = useState(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const deferredSearch = useDeferredValue(search);

  const selectFile = (nextFile) => {
    setSubmitError('');
    if (!nextFile) return;
    const validation = validateCreditRideFile(nextFile);
    if (!validation.valid) {
      setFile(null);
      setFileError(validation.error);
      if (fileInputRef.current) fileInputRef.current.value = '';
      toast.error(validation.error);
      return;
    }
    setFile(nextFile);
    setFileError('');
  };

  const handleFileInputChange = (event) => {
    selectFile(event.target.files?.[0]);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    selectFile(event.dataTransfer?.files?.[0]);
  };

  const handleClearFile = () => {
    setFile(null);
    setFileError('');
    setSubmitError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUpload = async () => {
    const validation = validateCreditRideFile(file);
    if (!validation.valid) {
      setFileError(validation.error);
      toast.error(validation.error);
      return;
    }

    setUploading(true);
    setSubmitError('');
    try {
      const response = await bulkBookingService.giveCreditRidesBulk(file);
      const normalized = normalizeBulkCreditRideResponse(response);
      setBulkResult(normalized);
      setPage(1);
      setSearch('');
      setStatusFilter('ALL');
      toast.success(normalized.message);
    } catch (error) {
      const message = resolveBulkErrorMessage(error);
      setSubmitError(message);
      toast.error(message);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadResults = () => {
    const rows = bulkResult?.results ?? [];
    if (rows.length === 0) {
      toast.error('No results available to export.');
      return;
    }
    downloadBlob(buildCreditRideResultsCsv(rows), getCreditRideResultsFilename());
    toast.success('Results CSV downloaded.');
  };

  const results = useMemo(() => bulkResult?.results ?? [], [bulkResult?.results]);

  const filteredResults = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return results.filter((item) => {
      if (statusFilter === 'SUCCESS' && !item.isSuccess) return false;
      if (statusFilter === 'FAILED' && item.isSuccess) return false;
      if (!term) return true;
      return (
        String(item.row).toLowerCase().includes(term) ||
        item.employeePhone.toLowerCase().includes(term) ||
        item.bookingId.toLowerCase().includes(term) ||
        item.rideId.toLowerCase().includes(term) ||
        item.creditRideId.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.message.toLowerCase().includes(term)
      );
    });
  }, [deferredSearch, results, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / CREDIT_RIDE_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * CREDIT_RIDE_PAGE_SIZE;
    return filteredResults.slice(start, start + CREDIT_RIDE_PAGE_SIZE);
  }, [filteredResults, safePage]);

  const hasFilters = Boolean(search.trim()) || statusFilter !== 'ALL';

  const resetFilters = () => {
    setPage(1);
    setSearch('');
    setStatusFilter('ALL');
  };

  const columns = [
    {
      key: 'row',
      header: 'Row',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => `#${item.row}`,
    },
    {
      key: 'employeePhone',
      header: 'Employee Phone',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.employeePhone || 'N/A',
    },
    {
      key: 'bookingId',
      header: 'Booking ID',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.bookingId ? (
          <CopyableText value={item.bookingId} maxLength={12} label="Booking ID" />
        ) : (
          'N/A'
        ),
    },
    {
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={item.isSuccess ? 'success' : 'destructive'}>{item.status}</Badge>
      ),
    },
    {
      key: 'rideId',
      header: 'Ride ID',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.rideId ? <CopyableText value={item.rideId} maxLength={10} label="Ride ID" /> : 'N/A',
    },
    {
      key: 'creditRideId',
      header: 'Credit Ride ID',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.creditRideId ? (
          <CopyableText value={item.creditRideId} maxLength={10} label="Credit Ride ID" />
        ) : (
          'N/A'
        ),
    },
    {
      key: 'message',
      header: 'Message',
      className: 'min-w-52 text-xs text-muted-foreground',
      cell: (item) => item.message || 'N/A',
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <Coins className="size-4" />
          </span>
          <div>
            <CardTitle>Bulk Credit Ride Assignment</CardTitle>
            <CardDescription>
              Upload a CSV containing employee phone numbers and booking IDs.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-control border border-border bg-muted/30 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-foreground">
              CSV Format
            </p>
            <pre className="mt-2 overflow-x-auto rounded-control border border-border bg-card p-3 font-mono text-xs text-foreground">
              {CREDIT_RIDE_CSV_EXAMPLE}
            </pre>
            <p className="mt-2 text-xs text-muted-foreground">
              Required columns:{' '}
              <span className="font-semibold text-foreground">employee_phone</span>,{' '}
              <span className="font-semibold text-foreground">booking_id</span>
            </p>
          </div>

          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!uploading) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              'rounded-card border-2 border-dashed p-6 text-center transition-colors',
              dragging
                ? 'border-primary bg-primary-soft/45'
                : 'border-input bg-muted/25 hover:border-primary/70 hover:bg-primary-soft/20',
              fileError && 'border-destructive/60 bg-destructive/5',
            )}
          >
            <label className="flex cursor-pointer flex-col items-center justify-center gap-2">
              <span className="flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary-soft text-primary-text">
                <Upload className="size-6" />
              </span>

              <span className="text-sm font-semibold text-foreground">
                {file ? file.name : 'Upload Credit Ride CSV'}
              </span>

              <span className="text-xs text-muted-foreground">
                {file
                  ? `Size: ${formatFileSize(file.size)} · Ready to upload`
                  : 'Drag and drop your CSV here, or click to browse · CSV only · Maximum 2 MB'}
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept={CREDIT_RIDE_ACCEPT_ATTR}
                onChange={handleFileInputChange}
                disabled={uploading}
                className="sr-only"
              />
            </label>

            {file ? (
              <div className="mt-4 flex justify-center">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleClearFile}
                  disabled={uploading}
                >
                  <X />
                  Remove file
                </Button>
              </div>
            ) : null}
          </div>

          {fileError ? (
            <div className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{fileError}</span>
            </div>
          ) : null}

          {submitError ? (
            <div className="flex items-start gap-2 rounded-control border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-sm text-destructive">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{submitError}</span>
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-end gap-2">
            {file || bulkResult ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  handleClearFile();
                  setBulkResult(null);
                }}
                disabled={uploading}
              >
                Clear All
              </Button>
            ) : null}
            <Can permission={PERMISSIONS.CREDIT_RIDE_ASSIGN}>
              <Button
                type="button"
                variant="primary"
                loading={uploading}
                disabled={!file || uploading}
                onClick={handleUpload}
              >
                <Upload />
                {uploading ? 'Uploading...' : 'Assign Credit Rides'}
              </Button>
            </Can>
          </div>
        </CardContent>
      </Card>

      {bulkResult ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Total Rows
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-foreground">
                    {formatNumber(bulkResult.total)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <FileSpreadsheet className="size-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Successful
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-success">
                    {formatNumber(bulkResult.successful)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-success/12 text-success">
                  <CheckCircle2 className="size-5" />
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Failed
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-destructive">
                    {formatNumber(bulkResult.failed)}
                  </p>
                </div>
                <span className="flex size-10 items-center justify-center rounded-xl bg-destructive/12 text-destructive">
                  <XCircle className="size-5" />
                </span>
              </CardContent>
            </Card>
          </div>

          <Card className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
              <div>
                <h2 className="font-display text-base font-semibold text-foreground">
                  Assignment Results
                </h2>
                <p className="text-xs text-muted-foreground">{bulkResult.message}</p>
              </div>

              <Button
                type="button"
                variant="primary"
                onClick={handleDownloadResults}
                disabled={results.length === 0}
              >
                <Download />
                Download Results
              </Button>
            </div>

            <TableToolbar
              search={search}
              onSearchChange={(val) => {
                setPage(1);
                setSearch(val);
              }}
              searchPlaceholder="Search row, phone, booking ID, ride ID, or message"
              filters={
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    value={statusFilter}
                    onValueChange={(val) => {
                      setPage(1);
                      setStatusFilter(val);
                    }}
                  >
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PRE_BOOKING_RESULT_STATUS_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {hasFilters ? (
                    <Button type="button" variant="ghost" size="sm" onClick={resetFilters}>
                      <RotateCcw />
                      Reset
                    </Button>
                  ) : null}
                </div>
              }
            />

            <DataTable
              columns={columns}
              data={paginatedResults}
              emptyState={
                <EmptyState
                  icon={FileSpreadsheet}
                  title="No matching rows"
                  description={
                    hasFilters
                      ? 'Try adjusting your search or status filter.'
                      : 'The server returned no row details for this upload.'
                  }
                />
              }
            />

            {filteredResults.length > 0 && (
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={filteredResults.length}
                pageSize={CREDIT_RIDE_PAGE_SIZE}
                onPageChange={setPage}
              />
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
