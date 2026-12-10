import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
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
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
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
  PRE_BOOKING_ACCEPT_ATTR,
  PRE_BOOKING_PAGE_SIZE,
  PRE_BOOKING_RESULT_STATUS_OPTIONS,
} from '@/config/bulkBooking/bulkBooking.config';
import { PERMISSIONS } from '@/config/permissions/permissions.config';
import { downloadBlob, formatCurrency, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import {
  buildPreBookingResultsCsv,
  getPreBookingResultsFilename,
  normalizePreBookingResponse,
} from '@/services/bulkBooking/bulkBooking.mapper';
import { bulkBookingService } from '@/services/bulkBooking/bulkBooking.service';
import { formatFileSize, validatePreBookingFile } from '@/utils/bulkBooking/bulkBooking.schemas';

export default function PreBookingPage() {
  const fileInputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [fileError, setFileError] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [responseResult, setResponseResult] = useState(null);

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const deferredSearch = useDeferredValue(search);

  const selectFile = (nextFile) => {
    setSubmitError('');
    if (!nextFile) return;
    const validation = validatePreBookingFile(nextFile);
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
    const validation = validatePreBookingFile(file);
    if (!validation.valid) {
      setFileError(validation.error);
      toast.error(validation.error);
      return;
    }

    setUploading(true);
    setSubmitError('');
    try {
      const response = await bulkBookingService.preBook(file);
      const normalized = normalizePreBookingResponse(response);
      setResponseResult(normalized);
      setPage(1);
      setSearch('');
      setStatusFilter('ALL');
      toast.success(normalized.message);
    } catch (error) {
      const msg = getErrorMessage(error);
      setSubmitError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadCsv = () => {
    const rows = responseResult?.results ?? [];
    if (rows.length === 0) {
      toast.error('No results available to export.');
      return;
    }
    const blob = buildPreBookingResultsCsv(rows);
    downloadBlob(blob, getPreBookingResultsFilename());
    toast.success('Results CSV downloaded.');
  };

  const results = useMemo(() => responseResult?.results ?? [], [responseResult?.results]);

  const filteredResults = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    return results.filter((item) => {
      if (statusFilter === 'SUCCESS' && !item.isSuccess) return false;
      if (statusFilter === 'FAILED' && item.isSuccess) return false;
      if (!term) return true;
      return (
        String(item.row).toLowerCase().includes(term) ||
        item.userId.toLowerCase().includes(term) ||
        item.scheduleMasterId.toLowerCase().includes(term) ||
        item.pickupStopId.toLowerCase().includes(term) ||
        item.dropStopId.toLowerCase().includes(term) ||
        item.rideDate.toLowerCase().includes(term) ||
        item.bookingId.toLowerCase().includes(term) ||
        item.rideId.toLowerCase().includes(term) ||
        item.status.toLowerCase().includes(term) ||
        item.message.toLowerCase().includes(term)
      );
    });
  }, [deferredSearch, results, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredResults.length / PRE_BOOKING_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const paginatedResults = useMemo(() => {
    const start = (safePage - 1) * PRE_BOOKING_PAGE_SIZE;
    return filteredResults.slice(start, start + PRE_BOOKING_PAGE_SIZE);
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
      key: 'status',
      header: 'Status',
      className: 'whitespace-nowrap',
      cell: (item) => (
        <Badge variant={item.isSuccess ? 'success' : 'destructive'}>{item.status}</Badge>
      ),
    },
    {
      key: 'userId',
      header: 'User ID',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.userId ? <CopyableText value={item.userId} maxLength={8} label="User ID" /> : 'N/A',
    },
    {
      key: 'scheduleMasterId',
      header: 'Schedule ID',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.scheduleMasterId ? (
          <CopyableText value={item.scheduleMasterId} maxLength={8} label="Schedule ID" />
        ) : (
          'N/A'
        ),
    },
    {
      key: 'stops',
      header: 'Pickup / Drop Stop ID',
      className: 'min-w-44',
      cell: (item) => (
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Pickup:</span>
            {item.pickupStopId ? (
              <CopyableText value={item.pickupStopId} maxLength={8} label="Pickup Stop ID" />
            ) : (
              <span>N/A</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Drop:</span>
            {item.dropStopId ? (
              <CopyableText value={item.dropStopId} maxLength={8} label="Drop Stop ID" />
            ) : (
              <span>N/A</span>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'rideDate',
      header: 'Ride Date',
      className: 'whitespace-nowrap font-medium text-foreground',
      cell: (item) => item.rideDate || 'N/A',
    },
    {
      key: 'fareAmount',
      header: 'Fare',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-foreground',
      cell: (item) => {
        if (item.fareAmount === null) return 'N/A';
        return typeof item.fareAmount === 'number'
          ? formatCurrency(item.fareAmount)
          : item.fareAmount;
      },
    },
    {
      key: 'bookingRide',
      header: 'Booking / Ride ID',
      className: 'min-w-40',
      cell: (item) => (
        <div className="space-y-1 text-xs">
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Booking:</span>
            {item.bookingId ? (
              <CopyableText value={item.bookingId} maxLength={10} label="Booking ID" />
            ) : (
              <span>N/A</span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-muted-foreground">Ride:</span>
            {item.rideId ? (
              <CopyableText value={item.rideId} maxLength={8} label="Ride ID" />
            ) : (
              <span>N/A</span>
            )}
          </div>
        </div>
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
    <PageContainer>
      <PageHeader
        title="Pre-Booking"
        description="Upload a CSV or Excel sheet to create bulk pre-bookings and review row-by-row processing results."
      />

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-start gap-3">
          <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <CalendarPlus className="size-4" />
          </span>
          <div>
            <CardTitle>Bulk Pre-Book Upload</CardTitle>
            <CardDescription>
              Upload a .csv, .xlsx, or .xls file under 10 MB to process bulk ride bookings.
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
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
                <FileSpreadsheet className="size-6" />
              </span>

              <span className="text-sm font-semibold text-foreground">
                {file ? file.name : 'Click to choose a file or drag and drop here'}
              </span>

              <span className="text-xs text-muted-foreground">
                {file
                  ? `Size: ${formatFileSize(file.size)} · Ready to upload`
                  : 'Supported formats: .csv, .xlsx, .xls · Maximum file size: 10 MB'}
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept={PRE_BOOKING_ACCEPT_ATTR}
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-muted-foreground">
              Expected columns include user_id, schedule_master_id, pickup_stop_id, drop_stop_id,
              ride_date, and fare_amount.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              {file || responseResult ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    handleClearFile();
                    setResponseResult(null);
                  }}
                  disabled={uploading}
                >
                  Clear All
                </Button>
              ) : null}
              <Can permission={PERMISSIONS.PRE_BOOKING_CREATE}>
                <Button
                  type="button"
                  variant="primary"
                  loading={uploading}
                  disabled={!file || uploading}
                  onClick={handleUpload}
                >
                  <Upload />
                  {uploading ? 'Uploading...' : 'Upload & Pre-Book'}
                </Button>
              </Can>
            </div>
          </div>
        </CardContent>
      </Card>

      {responseResult ? (
        <>
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card>
              <CardContent className="flex items-center justify-between py-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Total Rows
                  </p>
                  <p className="mt-1 font-display text-2xl font-bold text-foreground">
                    {formatNumber(responseResult.total)}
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
                    {formatNumber(responseResult.successful)}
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
                    {formatNumber(responseResult.failed)}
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
                  Pre-Booking Results
                </h2>
                <p className="text-xs text-muted-foreground">{responseResult.message}</p>
              </div>

              <Button
                type="button"
                variant="primary"
                onClick={handleDownloadCsv}
                disabled={results.length === 0}
              >
                <Download />
                Download Results CSV
              </Button>
            </div>

            <TableToolbar
              search={search}
              onSearchChange={(val) => {
                setPage(1);
                setSearch(val);
              }}
              searchPlaceholder="Search row, user ID, booking ID, date, or message"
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
                pageSize={PRE_BOOKING_PAGE_SIZE}
                onPageChange={setPage}
              />
            )}
          </Card>
        </>
      ) : null}
    </PageContainer>
  );
}
