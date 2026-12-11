import { Check, ChevronDown } from 'lucide-react';
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { Spinner } from '@/components/feedback/Spinner';
import { SearchInput } from '@/components/forms/SearchInput';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';

/**
 * Searchable dropdown styled like SelectTrigger.
 * Supports either local `options` filtering or server-backed `loadOptions({ search, page, signal })`.
 */
export function SearchableSelect({
  id,
  value = '',
  onValueChange,
  options = [],
  loadOptions,
  selectedOption = null,
  placeholder = 'Select an option',
  searchPlaceholder = 'Search...',
  emptyText = 'No matching options found.',
  icon: Icon,
  iconClassName,
  disabled = false,
  error,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const isAsync = typeof loadOptions === 'function';
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);

  const [asyncOptions, setAsyncOptions] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetchError, setFetchError] = useState('');
  const [cachedSelected, setCachedSelected] = useState(null);
  const abortRef = useRef(null);
  const loadingMoreRef = useRef(false);

  const fetchPage = useCallback(
    async (searchTerm, pageNum = 1, append = false) => {
      if (!isAsync) return;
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
        const res = await loadOptions({
          search: searchTerm.trim(),
          page: pageNum,
          signal: controller.signal,
        });
        if (controller.signal.aborted) return;

        const incoming = Array.isArray(res?.options) ? res.options : [];
        setAsyncOptions((prev) => {
          if (!append) return incoming;
          const seen = new Set(prev.map((item) => item.value));
          const merged = [...prev];
          incoming.forEach((item) => {
            if (!seen.has(item.value)) merged.push(item);
          });
          return merged;
        });
        setPage(pageNum);
        setHasMore(Boolean(res?.hasMore));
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
    },
    [isAsync, loadOptions],
  );

  useEffect(() => {
    if (!isAsync) return undefined;
    if (!open) {
      abortRef.current?.abort();
      return undefined;
    }

    const timer = setTimeout(() => {
      fetchPage(deferredSearch, 1, false);
    }, 200);

    return () => clearTimeout(timer);
  }, [deferredSearch, fetchPage, isAsync, open]);

  const localFilteredOptions = useMemo(() => {
    if (isAsync) return [];
    const term = deferredSearch.trim().toLowerCase();
    if (!term) return options;
    return options.filter((opt) => {
      const haystack = [opt.label, opt.subtitle, opt.searchText].filter(Boolean).join(' ').toLowerCase();
      return haystack.includes(term);
    });
  }, [deferredSearch, isAsync, options]);

  const visibleOptions = useMemo(() => {
    if (!isAsync) return localFilteredOptions;
    if (!deferredSearch.trim() && asyncOptions.length === 0 && options.length > 0 && loading) {
      return options;
    }
    return asyncOptions;
  }, [asyncOptions, deferredSearch, isAsync, loading, localFilteredOptions, options]);

  const resolvedSelectedOption = useMemo(() => {
    if (!value) return null;
    if (selectedOption && selectedOption.value === value) return selectedOption;
    if (cachedSelected && cachedSelected.value === value) return cachedSelected;
    return (
      asyncOptions.find((item) => item.value === value) ??
      options.find((item) => item.value === value) ??
      null
    );
  }, [asyncOptions, cachedSelected, options, selectedOption, value]);

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (!nextOpen) {
      setSearch('');
    }
  };

  const handleSelect = (option) => {
    setCachedSelected(option);
    onValueChange?.(option.value, option);
    setOpen(false);
    setSearch('');
  };

  const displayLabel = resolvedSelectedOption?.label || '';

  const handleListScroll = (event) => {
    if (!isAsync || !hasMore || loading || loadingMore || loadingMoreRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
    if (scrollHeight - scrollTop - clientHeight <= 36) {
      fetchPage(deferredSearch, page + 1, true);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-invalid={ariaInvalid ?? (error ? true : undefined)}
          aria-describedby={ariaDescribedBy}
          className={cn(
            'flex h-10 w-full items-center justify-between gap-2 rounded-control border border-input bg-card px-3 text-left text-sm text-foreground transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:border-primary-text focus-visible:outline-2 focus-visible:outline-ring/30 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive',
            Icon && 'pl-1.5',
            className,
          )}
        >
          {Icon ? (
            <span className="flex min-w-0 items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'flex size-7 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary-soft text-primary-text',
                  iconClassName,
                )}
              >
                <Icon className="size-4" />
              </span>
              <span className={cn('truncate', !displayLabel && 'text-muted-foreground')}>
                {displayLabel || placeholder}
              </span>
            </span>
          ) : (
            <span className={cn('truncate', !displayLabel && 'text-muted-foreground')}>
              {displayLabel || placeholder}
            </span>
          )}
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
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
            placeholder={searchPlaceholder}
            autoFocus
          />
        </div>

        <div
          onScroll={handleListScroll}
          className="scrollbar-thin max-h-60 overflow-y-auto p-1.5"
        >
          {loading && visibleOptions.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs text-muted-foreground">
              <Spinner className="size-4" />
              <span>Searching...</span>
            </div>
          ) : fetchError ? (
            <div className="space-y-2 px-3 py-4 text-center text-xs text-destructive">
              <p>{fetchError}</p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fetchPage(deferredSearch, 1, false)}
              >
                Retry
              </Button>
            </div>
          ) : visibleOptions.length === 0 ? (
            <p className="px-3 py-5 text-center text-xs text-muted-foreground">{emptyText}</p>
          ) : (
            <div className="space-y-0.5">
              {visibleOptions.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    disabled={option.disabled}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors',
                      isSelected
                        ? 'bg-primary-soft font-medium text-foreground'
                        : option.disabled
                          ? 'cursor-not-allowed opacity-50'
                          : 'text-popover-foreground hover:bg-muted',
                    )}
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2">
                      <Check
                        className={cn(
                          'mt-0.5 size-4 shrink-0 text-primary-text transition-opacity',
                          isSelected ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{option.label}</p>
                        {option.subtitle ? (
                          <p className="truncate text-xs text-muted-foreground">
                            {option.subtitle}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    {option.badge ? (
                      <Badge variant="neutral" className="shrink-0 text-[11px]">
                        {option.badge}
                      </Badge>
                    ) : null}
                  </button>
                );
              })}

              {isAsync && loadingMore ? (
                <div className="flex items-center justify-center gap-2 py-2 text-xs text-muted-foreground">
                  <Spinner className="size-3.5" />
                  <span>Loading more...</span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
