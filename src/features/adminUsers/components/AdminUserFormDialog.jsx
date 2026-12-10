import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Lock,
  Mail,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';
import { FormField } from '@/components/forms/FormField';
import { Skeleton } from '@/components/feedback/Skeleton';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Checkbox } from '@/components/ui/Checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { filterNavigationGroups, navigation } from '@/config/navigation/navigation.config';
import { formatPermissionLabel } from '@/config/permissions/permissions.config';
import { cn } from '@/lib/utils';
import { getErrorMessage } from '@/services/api/apiError';
import { adminUsersService } from '@/services/adminUsers/adminUsers.service';
import {
  buildCreateAdminUserPayload,
  buildUpdateAdminUserPayload,
  createAdminUserSchema,
  editAdminUserSchema,
} from '@/utils/adminUsers/adminUsers.schemas';

export function AdminUserFormDialog({
  open,
  onOpenChange,
  mode = 'create',
  adminUser = null,
  permissionOptions = [],
  permissionsLoading = false,
  permissionsError = null,
  onRetryPermissions,
  onSuccess,
}) {
  const editing = mode === 'edit' && Boolean(adminUser?.id);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showStandardAccess, setShowStandardAccess] = useState(false);

  const {
    control,
    register,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(editing ? editAdminUserSchema : createAdminUserSchema),
    defaultValues: {
      name: editing ? (adminUser?.name ?? '') : '',
      email: editing ? (adminUser?.email ?? '') : '',
      password: '',
      permissions: editing && Array.isArray(adminUser?.permissions) ? adminUser.permissions : [],
    },
  });

  const watchedPermissions = useWatch({ control, name: 'permissions' });
  const selectedPermissions = useMemo(
    () => (Array.isArray(watchedPermissions) ? watchedPermissions : []),
    [watchedPermissions],
  );

  // Derive visible sidebar items directly from navigation config + ticked checkboxes.
  const { gatedItems, standardItems } = useMemo(() => {
    const groups = filterNavigationGroups(navigation, {
      isSuperAdmin: false,
      permissions: selectedPermissions,
    });
    const allItems = groups.flatMap((group) =>
      group.items.flatMap((item) => (item.children ? item.children : [item])),
    );
    return {
      gatedItems: allItems.filter((item) => Boolean(item.permission)),
      standardItems: allItems.filter((item) => !item.permission),
    };
  }, [selectedPermissions]);

  const allSelected =
    permissionOptions.length > 0 &&
    permissionOptions.every((key) => selectedPermissions.includes(key));

  const togglePermission = (key, checked) => {
    const next = checked
      ? Array.from(new Set([...selectedPermissions, key]))
      : selectedPermissions.filter((item) => item !== key);
    setValue('permissions', next, { shouldValidate: true, shouldDirty: true });
  };

  const handleToggleAllPermissions = () => {
    const next = allSelected ? [] : [...permissionOptions];
    setValue('permissions', next, { shouldValidate: true, shouldDirty: true });
  };

  const onSubmit = async (values) => {
    setSubmitting(true);
    try {
      const sanitizedValues =
        permissionOptions.length > 0
          ? {
              ...values,
              permissions: (values.permissions ?? []).filter((key) =>
                permissionOptions.includes(key),
              ),
            }
          : values;

      if (editing) {
        const payload = buildUpdateAdminUserPayload(sanitizedValues);
        const response = await adminUsersService.update(adminUser.id, payload);
        toast.success(response?.message || 'Admin user updated successfully.');
      } else {
        const payload = buildCreateAdminUserPayload(sanitizedValues);
        const response = await adminUsersService.create(payload);
        toast.success(response?.message || 'Admin user created successfully.');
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
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!submitting) onOpenChange(next);
      }}
    >
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader className="border-b border-border/80 pb-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary-soft text-primary-text">
              <ShieldCheck className="size-5" />
            </span>
            <div>
              <DialogTitle>{editing ? 'Edit Admin User' : 'Create Admin User'}</DialogTitle>
              <DialogDescription>
                {editing
                  ? 'Update supervisor profile details and module permissions.'
                  : 'Add a new supervisor account and configure their access permissions.'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 pt-1" noValidate>
          <div className="space-y-4 rounded-control border border-border/80 bg-muted/15 p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Account Details
              </p>
              {editing ? (
                <Badge variant="neutral" className="text-[11px]">
                  Supervisor
                </Badge>
              ) : null}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <FormField label="Full Name" required error={errors.name?.message}>
                <Input
                  icon={User}
                  placeholder="Enter full name"
                  disabled={submitting}
                  {...register('name')}
                />
              </FormField>

              <FormField
                label="Email Address"
                required={!editing}
                hint={editing ? 'Email is locked after creation.' : undefined}
                error={errors.email?.message}
              >
                <Input
                  icon={Mail}
                  type="email"
                  placeholder="Enter email address"
                  disabled={editing || submitting}
                  {...register('email')}
                />
              </FormField>
            </div>

            {!editing ? (
              <FormField
                label="Password"
                required
                hint="Minimum 8 characters."
                error={errors.password?.message}
              >
                <div className="relative">
                  <Input
                    icon={Lock}
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter strong password"
                    className="pr-10"
                    disabled={submitting}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    disabled={submitting}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
              </FormField>
            ) : null}
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-foreground">Module Permissions</p>
                <p className="text-xs text-muted-foreground">
                  Choose which restricted actions this supervisor can access.
                </p>
              </div>
              <div className="flex items-center gap-2">
                {permissionOptions.length > 0 ? (
                  <button
                    type="button"
                    onClick={handleToggleAllPermissions}
                    disabled={submitting}
                    className="text-xs font-semibold text-primary-text transition-opacity hover:underline disabled:opacity-50"
                  >
                    {allSelected ? 'Clear all' : 'Select all'}
                  </button>
                ) : null}
                <Badge variant={selectedPermissions.length > 0 ? 'primary' : 'neutral'}>
                  {selectedPermissions.length} / {permissionOptions.length}
                </Badge>
              </div>
            </div>

            {permissionsLoading && permissionOptions.length === 0 ? (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <Skeleton key={index} className="h-14 w-full rounded-control" />
                ))}
              </div>
            ) : permissionsError && permissionOptions.length === 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-destructive/40 bg-destructive/10 px-3.5 py-3 text-xs text-destructive">
                <div className="flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0" />
                  <span>{permissionsError}</span>
                </div>
                {onRetryPermissions ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={onRetryPermissions}
                    disabled={submitting}
                  >
                    <RefreshCw />
                    Retry
                  </Button>
                ) : null}
              </div>
            ) : permissionOptions.length === 0 ? (
              <div className="rounded-control border border-dashed border-border bg-muted/20 px-4 py-3 text-xs text-muted-foreground">
                No assignable permissions returned by the server.
              </div>
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {permissionOptions.map((key) => {
                  const isChecked = selectedPermissions.includes(key);
                  const checkboxId = `perm-${key}`;
                  return (
                    <label
                      key={key}
                      htmlFor={checkboxId}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-control border px-3.5 py-3 transition-colors',
                        isChecked
                          ? 'border-primary/60 bg-primary-soft/35'
                          : 'border-border bg-card hover:border-primary/40 hover:bg-muted/30',
                        submitting && 'cursor-not-allowed opacity-60',
                      )}
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={isChecked}
                        onCheckedChange={(checked) => togglePermission(key, Boolean(checked))}
                        disabled={submitting}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-foreground">
                          {formatPermissionLabel(key)}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-muted-foreground">
                          {key}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-control border border-border/80 bg-muted/15 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-foreground">
                Sidebar items this admin will see
              </p>
              <Badge variant={gatedItems.length > 0 ? 'primary' : 'neutral'} className="text-[11px]">
                {gatedItems.length} gated unlocked
              </Badge>
            </div>

            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {gatedItems.length > 0 ? (
                gatedItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Badge key={item.id} variant="primary" className="gap-1.5 py-1 text-xs">
                      {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : <Check className="size-3.5" />}
                      {item.label}
                    </Badge>
                  );
                })
              ) : (
                <span className="text-xs text-muted-foreground">
                  No gated sidebar modules unlocked — only standard modules will appear.
                </span>
              )}
            </div>

            <div className="mt-3 border-t border-border/60 pt-2.5">
              <button
                type="button"
                onClick={() => setShowStandardAccess((openState) => !openState)}
                className="flex w-full items-center justify-between text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>Standard open modules ({standardItems.length})</span>
                <ChevronDown
                  className={cn(
                    'size-3.5 transition-transform duration-200',
                    showStandardAccess && 'rotate-180',
                  )}
                />
              </button>

              {showStandardAccess ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {standardItems.map((item) => (
                    <Badge key={item.id} variant="neutral" className="text-[11px] font-medium">
                      {item.label}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          <DialogFooter className="border-t border-border/80 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {submitting
                ? editing
                  ? 'Saving...'
                  : 'Creating...'
                : editing
                  ? 'Save Changes'
                  : 'Create Admin User'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
