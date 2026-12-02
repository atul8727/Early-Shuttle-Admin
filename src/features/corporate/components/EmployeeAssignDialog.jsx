import { ChevronLeft, ChevronRight, Route as RouteIcon, Ticket } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Spinner } from '@/components/feedback/Spinner';
import { SearchInput } from '@/components/forms/SearchInput';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { getErrorMessage } from '@/services/api/apiError';
import { corporateService } from '@/services/corporate/corporate.service';
import { routeManagementService } from '@/services/routeManagement/routeManagement.service';

const PAGE_LIMIT = 5;

function findArrayInResponse(response) {
  const data = response?.data;
  if (Array.isArray(data)) return data;
  if (!data || typeof data !== 'object') return [];
  for (const key of ['routes', 'passes', 'items', 'rows', 'data', 'list']) {
    if (Array.isArray(data[key])) return data[key];
  }
  return Object.values(data).find(Array.isArray) ?? [];
}

function formatPassSubtext(pass) {
  const parts = [];
  if (Array.isArray(pass.routes) && pass.routes.length > 0) {
    const codes = pass.routes
      .map((r) => r.route_code ?? r.code ?? r.id)
      .filter(Boolean)
      .join(', ');
    if (codes) parts.push(`Route Ids: ${codes}`);
  } else if (Array.isArray(pass.route_codes) && pass.route_codes.length > 0) {
    parts.push(`Route Ids: ${pass.route_codes.join(', ')}`);
  } else if (Array.isArray(pass.route_ids) && pass.route_ids.length > 0) {
    parts.push(`Routes: ${pass.route_ids.length}`);
  }
  if (pass.duration) parts.push(pass.duration);
  if (pass.rides) parts.push(`${pass.rides} rides`);
  return parts.join(' · ');
}

function mapOption(mode, item) {
  if (mode === 'route') {
    return {
      id: item.id,
      label: item.name || 'Unnamed route',
      subtext: item.route_code ? `Route Code: ${item.route_code}` : null,
    };
  }
  return {
    id: item.id,
    label: item.name || 'Unnamed pass',
    subtext: formatPassSubtext(item),
  };
}

function getAssignedOptions(mode, employee) {
  if (!employee || !mode) return [];
  if (mode === 'route') {
    return (employee.employeeRoutes ?? [])
      .map((item) => {
        const id = item.assigned_route ?? item.route?.id;
        if (!id) return null;
        return {
          id,
          label: item.route?.name || `Route (${String(id).slice(0, 7)}...)`,
          subtext: item.route?.route_code ? `Route Code: ${item.route.route_code}` : 'Assigned',
        };
      })
      .filter(Boolean);
  }
  return (employee.userPasses ?? [])
    .map((item) => {
      const id = item.pass_id ?? item.pass?.id;
      if (!id) return null;
      return {
        id,
        label: item.pass?.name || `Pass (${String(id).slice(0, 7)}...)`,
        subtext: [item.pass?.duration, item.pass?.rides ? `${item.pass.rides} rides` : null, item.status]
          .filter(Boolean)
          .join(' · '),
      };
    })
    .filter(Boolean);
}

function getInitialSelectedIds(mode, employee) {
  if (!employee || !mode) return [];
  const rawIds =
    mode === 'route'
      ? [
          ...(employee.employeeRoutes ?? []).map((item) => item.assigned_route ?? item.route?.id),
          employee.assignedRouteId,
        ]
      : (employee.userPasses ?? []).map((item) => item.pass_id ?? item.pass?.id);
  return [...new Set(rawIds.filter(Boolean))];
}

/**
 * Centered modal for assigning/updating an employee's routes (E8) or passes (E9).
 * Mount with a key per employee/mode so initial selections start clean without extra effects.
 */
export function EmployeeAssignDialog({
  open,
  onOpenChange,
  mode,
  organizationId,
  employee,
  onSuccess,
}) {
  const isRoute = mode === 'route';
  const Icon = isRoute ? RouteIcon : Ticket;
  const title = isRoute ? 'Add & Update Employee Routes' : 'Add & Update Pass';
  const searchPlaceholder = isRoute ? 'Search route name...' : 'Search pass name...';

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [fetchState, setFetchState] = useState({
    options: [],
    hasNextPage: false,
    loading: true,
    error: '',
  });
  const [selectedIds, setSelectedIds] = useState(() => getInitialSelectedIds(mode, employee));
  const [submitting, setSubmitting] = useState(false);

  const assignedFallbackOptions = useMemo(
    () => getAssignedOptions(mode, employee),
    [employee, mode],
  );

  useEffect(() => {
    if (!open || !mode || !organizationId) return undefined;
    const controller = new AbortController();
    const trimmedSearch = deferredSearch.trim() || undefined;

    const fetchPage = (withOrgFilter) => {
      const params = {
        ...(withOrgFilter ? { organization_id: organizationId } : {}),
        limit: PAGE_LIMIT,
        page,
        search: trimmedSearch,
      };
      return isRoute
        ? routeManagementService.list(params, { signal: controller.signal })
        : corporateService.listOrganizationPasses(params, { signal: controller.signal });
    };

    fetchPage(true)
      .then(async (response) => {
        let items = findArrayInResponse(response);
        let pagination = response?.data?.pagination;

        // If org-scoped pass/route query returns empty on page 1 with no search, try unscoped list
        if (items.length === 0 && page === 1 && !trimmedSearch) {
          const fallbackResponse = await fetchPage(false);
          items = findArrayInResponse(fallbackResponse);
          pagination = fallbackResponse?.data?.pagination;
        }

        const mapped = items.map((item) => mapOption(mode, item));
        const hasNext =
          typeof pagination?.has_next_page === 'boolean'
            ? pagination.has_next_page
            : pagination?.total_pages
              ? page < pagination.total_pages
              : items.length >= PAGE_LIMIT;

        setFetchState({
          options: mapped,
          hasNextPage: hasNext,
          loading: false,
          error: '',
        });
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setFetchState((prev) => ({ ...prev, loading: false, error: getErrorMessage(error) }));
        }
      });

    return () => controller.abort();
  }, [deferredSearch, isRoute, mode, open, organizationId, page]);

  // Keep any already-assigned items visible even if they sit on another page
  const displayOptions = useMemo(() => {
    const byId = new Map(fetchState.options.map((item) => [item.id, item]));
    if (page === 1 && !deferredSearch.trim()) {
      assignedFallbackOptions.forEach((item) => {
        if (!byId.has(item.id)) byId.set(item.id, item);
      });
    }
    return [...byId.values()];
  }, [assignedFallbackOptions, deferredSearch, fetchState.options, page]);

  const toggleId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleConfirm = async () => {
    if (!employee) return;
    setSubmitting(true);
    try {
      if (isRoute) {
        await corporateService.assignEmployeeRoutes({
          employee_id: employee.id,
          route_ids: selectedIds,
        });
        toast.success('Employee routes updated successfully.');
      } else {
        await corporateService.assignEmployeePasses({
          employee_id: employee.id,
          pass_id: selectedIds,
          user_id: employee.userId || employee.user?.id,
        });
        toast.success('Employee passes updated successfully.');
      }
      onOpenChange(false);
      onSuccess?.();
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !submitting && onOpenChange(next)}>
      <DialogContent className="max-w-md gap-4 p-6 sm:p-7">
        <div className="flex flex-col items-center gap-2 pt-1 text-center">
          <div className="flex size-14 items-center justify-center rounded-full border-2 border-primary/35 bg-primary-soft text-primary-text">
            <Icon className="size-7" />
          </div>
          {employee?.user?.name ? (
            <p className="text-sm font-medium text-muted-foreground">
              Employee: <span className="font-semibold text-foreground">{employee.user.name}</span>
            </p>
          ) : null}
        </div>

        <DialogHeader className="items-center pr-0 text-center">
          <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 shrink-0"
            disabled={page <= 1 || fetchState.loading}
            aria-label="Previous page"
            onClick={() => {
              setFetchState((prev) => ({ ...prev, loading: true, error: '' }));
              setPage((p) => Math.max(1, p - 1));
            }}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <SearchInput
            value={search}
            className="flex-1"
            onChange={(event) => {
              setFetchState((prev) => ({ ...prev, loading: true, error: '' }));
              setPage(1);
              setSearch(event.target.value);
            }}
            onClear={() => {
              setFetchState((prev) => ({ ...prev, loading: true, error: '' }));
              setPage(1);
              setSearch('');
            }}
            placeholder={searchPlaceholder}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-10 shrink-0"
            disabled={!fetchState.hasNextPage || fetchState.loading}
            aria-label="Next page"
            onClick={() => {
              setFetchState((prev) => ({ ...prev, loading: true, error: '' }));
              setPage((p) => p + 1);
            }}
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>

        <div className="scrollbar-thin max-h-60 space-y-1.5 overflow-y-auto rounded-control border border-input bg-muted/20 p-2">
          {fetchState.loading ? (
            <div className="flex items-center justify-center gap-2 py-8 text-sm text-muted-foreground">
              <Spinner className="size-4" />
              <span>Loading options...</span>
            </div>
          ) : fetchState.error ? (
            <p className="py-6 text-center text-sm text-destructive">{fetchState.error}</p>
          ) : displayOptions.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No {isRoute ? 'routes' : 'passes'} found.
            </p>
          ) : (
            displayOptions.map((option) => {
              const checked = selectedIds.includes(option.id);
              return (
                <label
                  key={option.id}
                  className="flex cursor-pointer items-start gap-3 rounded-md border border-transparent px-2.5 py-2 transition-colors hover:border-primary/40 hover:bg-primary-soft/50"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => toggleId(option.id)}
                    className="mt-0.5"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-foreground">
                      {option.label}
                    </span>
                    {option.subtext ? (
                      <span className="mt-0.5 block text-xs text-muted-foreground">
                        {option.subtext}
                      </span>
                    ) : null}
                  </span>
                </label>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Page {page}</span>
          <span>{selectedIds.length} selected</span>
        </div>

        <DialogFooter className="flex-row justify-center gap-3 sm:justify-center">
          <Button
            variant="outline"
            className="min-w-28 border-primary-edge/60 text-primary-text hover:bg-primary-soft"
            onClick={() => onOpenChange(false)}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            className="min-w-28 font-bold"
            loading={submitting}
            onClick={handleConfirm}
          >
            Confirm
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
