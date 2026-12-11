import { Check, ChevronsUpDown, Compass, MapPin, Plus, X } from 'lucide-react';
import { useCallback, useDeferredValue, useEffect, useRef, useState } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { SearchInput } from '@/components/forms/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import {
  STOP_PAGE_SIZE,
  getStopTypeBadgeVariant,
  getStopTypeLabel,
} from '@/config/routeManagement/routeManagement.config';
import { StopFormDialog } from '@/features/routeManagement/components/StopFormDialog';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeStopList } from '@/services/routeManagement/routeManagement.mapper';
import { stopManagementService } from '@/services/routeManagement/stopManagement.service';

const EMPTY_STOP_VALUE = {
  id: '',
  name: '',
  stopType: '',
  landmark: '',
  zone: '',
  latitude: '',
  longitude: '',
};

export function StopPicker({
  id,
  value,
  onChange,
  placeholder = 'Search and select a stop',
  error,
  disabledStopIds = [],
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const [open, setOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const [options, setOptions] = useState([]);
  const [pagination, setPagination] = useState({ current_page: 1, total_pages: 1 });
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const abortRef = useRef(null);
  const loadingMoreRef = useRef(false);

  const loadStops = useCallback(async (searchTerm, pageNum = 1, append = false) => {
    if (append && loadingMoreRef.current) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (append) {
      loadingMoreRef.current = true;
      setLoadingMore(true);
    } else {
      loadingMoreRef.current = false;
      setLoading(true);
    }
    setFetchError('');

    try {
      const response = await stopManagementService.list(
        {
          page: pageNum,
          limit: STOP_PAGE_SIZE,
          search: searchTerm.trim() || undefined,
        },
        { signal: controller.signal },
      );
      const parsed = normalizeStopList(response);
      setOptions((prev) => {
        if (!append) return parsed.stops;
        const seen = new Set(prev.map((item) => item.id));
        const next = [...prev];
        parsed.stops.forEach((item) => {
          if (!seen.has(item.id)) next.push(item);
        });
        return next;
      });
      setPagination(parsed.pagination);
    } catch (err) {
      if (!controller.signal.aborted) {
        setFetchError(getErrorMessage(err));
      }
    } finally {
      if (!controller.signal.aborted) {
        loadingMoreRef.current = false;
        setLoading(false);
        setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      return undefined;
    }
    const timer = setTimeout(() => {
      loadStops(deferredSearch, 1, false);
    }, 200);
    return () => clearTimeout(timer);
  }, [deferredSearch, loadStops, open]);

  const handleSelect = (stop) => {
    onChange(stop);
    setOpen(false);
  };

  const handleCreatedOrDuplicate = (stop) => {
    if (stop?.id) {
      onChange(stop);
    }
    setOpen(false);
  };

  const hasMore = (pagination?.current_page ?? 1) < (pagination?.total_pages ?? 1);
  const selectedId = value?.id ?? '';

  const handleListScroll = (event) => {
    if (!hasMore || loading || loadingMore || loadingMoreRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollHeight - scrollTop - clientHeight <= 36) {
      loadStops(deferredSearch, (pagination?.current_page ?? 1) + 1, true);
    }
  };

  return (
    <div className="space-y-2.5">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id={id}
            type="button"
            aria-invalid={ariaInvalid ?? (error ? true : undefined)}
            aria-describedby={ariaDescribedBy}
            className={cn(
              'flex h-10 w-full items-center justify-between gap-2 rounded-control border border-input bg-card px-3 text-left text-sm transition-colors',
              'hover:border-primary hover:bg-primary-soft/40 focus-visible:border-primary-text focus-visible:outline-2 focus-visible:outline-ring/30',
              error && 'border-destructive',
            )}
          >
            <span className="flex min-w-0 items-center gap-2">
              <MapPin className="size-4 shrink-0 text-primary" />
              <span
                className={cn(
                  'truncate font-medium',
                  value?.id ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {value?.id ? value.name || 'Selected Stop' : placeholder}
              </span>
            </span>
            <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-[var(--radix-popover-trigger-width)] min-w-72 p-0"
        >
          <div className="border-b border-border p-2.5">
            <SearchInput
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
              placeholder="Search stops by name..."
              autoFocus
            />
          </div>

          <div
            onScroll={handleListScroll}
            className="scrollbar-thin max-h-60 overflow-y-auto p-1.5"
          >
            {loading && options.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
                <Spinner className="size-4" />
                <span>Searching stops...</span>
              </div>
            ) : fetchError ? (
              <div className="space-y-2 px-3 py-4 text-center text-xs text-destructive">
                <p>{fetchError}</p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => loadStops(deferredSearch, 1, false)}
                >
                  Retry
                </Button>
              </div>
            ) : options.length === 0 ? (
              <p className="px-3 py-5 text-center text-xs text-muted-foreground">
                No matching stops found.
              </p>
            ) : (
              <div className="space-y-1">
                {options.map((stop) => {
                  const isSelected = stop.id === selectedId;
                  const isUsedElsewhere = !isSelected && disabledStopIds.includes(stop.id);
                  const subtitle =
                    [stop.landmark, stop.zone].filter(Boolean).join(' · ') ||
                    (stop.latitude !== null && stop.longitude !== null
                      ? `${stop.latitude}, ${stop.longitude}`
                      : 'No coordinates');

                  return (
                    <button
                      key={stop.id}
                      type="button"
                      disabled={isUsedElsewhere}
                      onClick={() => handleSelect(stop)}
                      className={cn(
                        'flex w-full items-start justify-between gap-2 rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                        isSelected
                          ? 'bg-primary-soft text-foreground'
                          : isUsedElsewhere
                            ? 'cursor-not-allowed opacity-50'
                            : 'hover:bg-muted',
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          {isSelected ? (
                            <Check className="size-3.5 shrink-0 text-primary" />
                          ) : null}
                          <p className="truncate font-semibold text-foreground">{stop.name}</p>
                        </div>
                        <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                          {subtitle}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {stop.stopType ? (
                          <Badge variant={getStopTypeBadgeVariant(stop.stopType)}>
                            {getStopTypeLabel(stop.stopType)}
                          </Badge>
                        ) : null}
                        {isUsedElsewhere ? (
                          <Badge variant="neutral">In route</Badge>
                        ) : (
                          <Badge variant={stop.routesCount > 0 ? 'primary' : 'neutral'}>
                            {stop.routesCount} {stop.routesCount === 1 ? 'route' : 'routes'}
                          </Badge>
                        )}
                      </div>
                    </button>
                  );
                })}

                {loadingMore ? (
                  <div className="flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
                    <Spinner className="size-3.5" />
                    <span>Loading more stops...</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>

          <div className="border-t border-border p-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full justify-center"
              onClick={() => {
                setOpen(false);
                setCreateOpen(true);
              }}
            >
              <Plus />
              Create New Stop
            </Button>
          </div>
        </PopoverContent>
      </Popover>

      {value?.id ? (
        <div className="flex items-start justify-between gap-2 rounded-control border border-border bg-card/60 px-3 py-2 text-xs">
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <p className="truncate font-semibold text-foreground">{value.name || 'Stop'}</p>
              {value.stopType ? (
                <Badge variant={getStopTypeBadgeVariant(value.stopType)}>
                  {getStopTypeLabel(value.stopType)}
                </Badge>
              ) : null}
            </div>
            {value.landmark || value.zone ? (
              <p className="truncate text-muted-foreground">
                {[value.landmark, value.zone].filter(Boolean).join(' · ')}
              </p>
            ) : null}
            <p className="flex items-center gap-1 font-mono text-[11px] text-muted-foreground">
              <Compass className="size-3 shrink-0 text-primary" />
              <span>
                {value.latitude !== null && value.latitude !== undefined && value.latitude !== ''
                  ? `${value.latitude}, ${value.longitude}`
                  : 'Coordinates N/A'}
              </span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onChange({ ...EMPTY_STOP_VALUE })}
            aria-label="Clear selected stop"
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ) : null}

      <StopFormDialog
        key={`picker-create-${createOpen}-${search}`}
        open={createOpen}
        onOpenChange={setCreateOpen}
        mode="create"
        initialName={search.trim()}
        onSuccess={handleCreatedOrDuplicate}
        onDuplicateStop={handleCreatedOrDuplicate}
      />
    </div>
  );
}
