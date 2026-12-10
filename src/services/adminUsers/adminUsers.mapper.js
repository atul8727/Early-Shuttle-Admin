import { HIDDEN_PERMISSION_KEYS } from '@/config/permissions/permissions.config';

function filterVisiblePermissions(list) {
  return list.filter(
    (item) => typeof item === 'string' && item.trim().length > 0 && !HIDDEN_PERMISSION_KEYS.has(item.trim()),
  );
}

export function normalizeAdminUser(raw = {}) {
  return {
    id: raw.id ?? '',
    name: raw.name ?? '',
    email: raw.email ?? '',
    isSuperAdmin: Boolean(raw.is_super_admin),
    permissions: Array.isArray(raw.permissions) ? filterVisiblePermissions(raw.permissions) : [],
    createdAt: raw.createdAt ?? null,
    updatedAt: raw.updatedAt ?? null,
  };
}

export function normalizeAdminUsersList(response) {
  const list = response?.data;
  if (!Array.isArray(list)) return [];
  return list.map(normalizeAdminUser);
}

export function normalizePermissionOptions(response) {
  const data = response?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) return [];
  return Array.from(new Set(filterVisiblePermissions(Object.values(data))));
}
