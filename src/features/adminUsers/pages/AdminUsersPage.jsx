import { Pencil, Plus, ShieldAlert, ShieldCheck, Trash2, Users } from 'lucide-react';
import { useDeferredValue, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { PageContainer } from '@/components/common/PageContainer';
import { PageHeader } from '@/components/common/PageHeader';
import { DataTable } from '@/components/data-display/DataTable';
import { TableToolbar } from '@/components/data-display/TableToolbar';
import { EmptyState } from '@/components/feedback/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ConfirmAlertDialog } from '@/components/ui/ConfirmAlertDialog';
import { formatPermissionLabel } from '@/config/permissions/permissions.config';
import { AdminUserFormDialog } from '@/features/adminUsers/components/AdminUserFormDialog';
import { useAdminUsers } from '@/hooks/adminUsers/useAdminUsers';
import { usePermissionOptions } from '@/hooks/adminUsers/usePermissionOptions';
import { ROUTES } from '@/routes/routeConfig';
import { adminUsersService } from '@/services/adminUsers/adminUsers.service';
import { getErrorMessage } from '@/services/api/apiError';

export default function AdminUsersPage() {
  const { data: users, loading, error, isForbidden, refresh } = useAdminUsers();
  const {
    data: permissionOptions,
    loading: permissionsLoading,
    error: permissionsError,
    refresh: refreshPermissions,
  } = usePermissionOptions();

  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const deferredSearch = useDeferredValue(search);

  const isEditMode = Boolean(editTarget?.id);
  const formOpen = createOpen || isEditMode;

  const handleFormOpenChange = (open) => {
    if (!open) {
      setCreateOpen(false);
      setEditTarget(null);
    } else if (!isEditMode) {
      setCreateOpen(true);
    }
  };

  const adminUsers = useMemo(() => (Array.isArray(users) ? users : []), [users]);

  const filteredUsers = useMemo(() => {
    const term = deferredSearch.trim().toLowerCase();
    if (!term) return adminUsers;
    return adminUsers.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        item.email.toLowerCase().includes(term) ||
        item.permissions.some(
          (perm) =>
            perm.toLowerCase().includes(term) ||
            formatPermissionLabel(perm).toLowerCase().includes(term),
        ),
    );
  }, [adminUsers, deferredSearch]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget?.id) return;
    setDeleting(true);
    try {
      const response = await adminUsersService.remove(deleteTarget.id);
      toast.success(response?.message || 'Admin user deleted successfully.');
      setDeleteTarget(null);
      refresh();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  };

  if (isForbidden && !loading) {
    return (
      <PageContainer>
        <Card className="mx-auto max-w-lg">
          <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
            <div className="flex size-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
              <ShieldAlert className="size-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="font-display text-xl font-bold text-foreground">
                You do not have access
              </h2>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
            <Button asChild variant="outline">
              <Link to={ROUTES.dashboard}>Back to dashboard</Link>
            </Button>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  const columns = [
    {
      key: 'name',
      header: 'Name',
      className: 'min-w-44 font-semibold text-foreground',
      cell: (item) => item.name || 'N/A',
    },
    {
      key: 'email',
      header: 'Email',
      className: 'min-w-52 text-muted-foreground',
      cell: (item) => item.email || 'N/A',
    },
    {
      key: 'role',
      header: 'Role',
      className: 'whitespace-nowrap',
      cell: (item) =>
        item.isSuperAdmin ? (
          <Badge variant="primary">
            <ShieldCheck className="size-3.5" />
            Super Admin
          </Badge>
        ) : (
          <Badge variant="neutral">Supervisor</Badge>
        ),
    },
    {
      key: 'permissions',
      header: 'Permissions',
      className: 'min-w-64',
      cell: (item) => {
        if (item.isSuperAdmin) {
          return <Badge variant="success">All access</Badge>;
        }
        if (!item.permissions || item.permissions.length === 0) {
          return <span className="text-xs text-muted-foreground">No extra access</span>;
        }
        return (
          <div className="flex flex-wrap gap-1.5">
            {item.permissions.map((key) => (
              <Badge key={key} variant="neutral" title={key}>
                {formatPermissionLabel(key)}
              </Badge>
            ))}
          </div>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      className: 'whitespace-nowrap',
      cell: (item) => {
        if (item.isSuperAdmin) {
          return <Badge variant="outline">Protected</Badge>;
        }
        return (
          <div className="inline-flex items-center justify-end gap-2">
            <Button type="button" size="sm" onClick={() => setEditTarget(item)}>
              <Pencil />
              Edit
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={() => setDeleteTarget(item)}
            >
              <Trash2 />
              Delete
            </Button>
          </div>
        );
      },
    },
  ];

  return (
    <PageContainer>
      <PageHeader
        title="Admin Users"
        description="Manage administrator accounts, supervisor roles, and module permissions."
        actions={
          <Button type="button" onClick={() => setCreateOpen(true)}>
            <Plus />
            Create Admin User
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <TableToolbar
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by name, email, or permission"
        />

        <DataTable
          columns={columns}
          data={filteredUsers}
          loading={loading && !users}
          error={error}
          onRetry={refresh}
          emptyState={
            <EmptyState
              icon={Users}
              title={search.trim() ? 'No matching admin users' : 'No admin users found'}
              description={
                search.trim()
                  ? 'Try adjusting your search query.'
                  : 'Create a supervisor account to grant targeted module permissions.'
              }
              action={
                !search.trim() ? (
                  <Button type="button" onClick={() => setCreateOpen(true)}>
                    <Plus />
                    Create Admin User
                  </Button>
                ) : undefined
              }
            />
          }
        />
      </Card>

      <AdminUserFormDialog
        key={`${isEditMode ? 'edit' : 'create'}-${editTarget?.id ?? 'new'}-${formOpen}`}
        open={formOpen}
        onOpenChange={handleFormOpenChange}
        mode={isEditMode ? 'edit' : 'create'}
        adminUser={editTarget}
        permissionOptions={permissionOptions}
        permissionsLoading={permissionsLoading}
        permissionsError={permissionsError}
        onRetryPermissions={refreshPermissions}
        onSuccess={refresh}
      />

      <ConfirmAlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next && !deleting) setDeleteTarget(null);
        }}
        tone="danger"
        loading={deleting}
        details={[
          { label: 'Name', value: deleteTarget?.name || 'N/A' },
          { label: 'Email', value: deleteTarget?.email || 'N/A' },
        ]}
        title="Delete Admin User"
        highlightText={deleteTarget?.name ? `"${deleteTarget.name}"?` : 'this user?'}
        description="This action permanently removes this supervisor account and revokes all of their assigned permissions."
        confirmLabel="Delete User"
        cancelLabel="Cancel"
        onConfirm={handleConfirmDelete}
      />
    </PageContainer>
  );
}
