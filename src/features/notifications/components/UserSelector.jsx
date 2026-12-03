import { Check, ChevronDown, ChevronLeft, ChevronRight, Search, User } from 'lucide-react';
import { useDeferredValue, useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/Popover';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { normalizeUserList } from '@/services/userManagement/userManagement.mapper';
import { userManagementService } from '@/services/userManagement/userManagement.service';

export function UserSelector({
  id,
  value,
  selectedUser,
  onSelect,
  disabled = false,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState({
    users: [],
    totalPages: 1,
    loading: false,
    error: '',
  });
  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    if (!open) return undefined;
    const controller = new AbortController();

    userManagementService
      .list(
        {
          page,
          limit: 10,
          account_status: 'ACTIVE',
          search: deferredSearch.trim() || undefined,
        },
        { signal: controller.signal },
      )
      .then((response) => {
        const parsed = normalizeUserList(response);
        setState({
          users: parsed.users,
          totalPages: Number(parsed.pagination?.total_pages) || 1,
          loading: false,
          error: '',
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: getErrorMessage(error),
          }));
        }
      });

    return () => controller.abort();
  }, [deferredSearch, open, page]);

  const handleOpenChange = (nextOpen) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setState((prev) => ({ ...prev, loading: true, error: '' }));
    }
  };

  const displayLabel = selectedUser?.id === value
    ? `${selectedUser.name || 'Unnamed User'}${selectedUser.phoneNumber ? ` (${selectedUser.phoneNumber})` : ''}`
    : '';

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          disabled={disabled}
          aria-invalid={ariaInvalid}
          aria-describedby={ariaDescribedBy}
          className={cn(
            'flex h-10 w-full items-center justify-between gap-2 rounded-control border border-input bg-card pl-1.5 pr-3 text-left text-sm transition-colors hover:border-primary hover:bg-primary-soft/40 focus-visible:border-primary-text focus-visible:outline-2 focus-visible:outline-ring/30 disabled:cursor-not-allowed disabled:opacity-60 aria-[invalid=true]:border-destructive',
            displayLabel ? 'text-foreground' : 'text-muted-foreground',
          )}
        >
          <span className="flex min-w-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary-soft text-primary-text"
            >
              <User className="size-4" />
            </span>
            <span className="truncate">{displayLabel || 'Search and select an active user'}</span>
          </span>
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </PopoverTrigger>

      <PopoverContent align="start" className="w-[var(--radix-popover-trigger-width)] min-w-72 p-3">
        <div className="space-y-3">
          <Input
            icon={Search}
            placeholder="Search by name, email or phone"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
              setState((prev) => ({ ...prev, loading: true, error: '' }));
            }}
          />

          <div className="scrollbar-thin max-h-60 divide-y divide-border overflow-y-auto rounded-lg border border-border">
            {state.loading ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                Loading active users...
              </p>
            ) : state.error ? (
              <p className="px-3 py-6 text-center text-xs text-destructive">{state.error}</p>
            ) : state.users.length === 0 ? (
              <p className="px-3 py-6 text-center text-xs text-muted-foreground">
                No active users found.
              </p>
            ) : (
              state.users.map((user) => {
                const selected = value === user.id;
                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => {
                      onSelect(user);
                      setOpen(false);
                    }}
                    className={cn(
                      'flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left text-sm transition-colors hover:bg-primary-soft/45',
                      selected && 'bg-primary-soft/60',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-foreground">
                        {user.name || 'Unnamed User'}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {[user.phoneNumber, user.email].filter(Boolean).join(' · ') || 'N/A'}
                      </p>
                    </div>
                    {selected ? <Check className="size-4 shrink-0 text-primary-text" /> : null}
                  </button>
                );
              })
            )}
          </div>

          {state.totalPages > 1 ? (
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>
                Page {page} of {state.totalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={page <= 1 || state.loading}
                  onClick={() => {
                    setPage((p) => p - 1);
                    setState((prev) => ({ ...prev, loading: true }));
                  }}
                >
                  <ChevronLeft />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={page >= state.totalPages || state.loading}
                  onClick={() => {
                    setPage((p) => p + 1);
                    setState((prev) => ({ ...prev, loading: true }));
                  }}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
