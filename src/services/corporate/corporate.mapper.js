export function normalizeOrganization(raw = {}) {
  return {
    id: raw.id ?? '',
    name: raw.name ?? '',
    address: raw.address ?? '',
    domainName: raw.domain_name ?? '',
    launchDate: raw.launch_date ?? null,
    isActive: Boolean(raw.is_active),
    totalEmployees: Number(raw.total_employees) || 0,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeOrganizationList(response) {
  const data = response?.data ?? {};
  return {
    organizations: Array.isArray(data.organizations)
      ? data.organizations.map(normalizeOrganization)
      : [],
    analytics: data.analytics ?? {},
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizeOrganizationDetail(response) {
  return normalizeOrganization(response?.data ?? response ?? {});
}

export function normalizeEmployee(raw = {}) {
  const user = raw.user ?? {};
  const employeeRoutes = Array.isArray(raw.employeeRoutes) ? raw.employeeRoutes : [];
  const userPasses = Array.isArray(raw.userPasses) ? raw.userPasses : [];
  const primaryRoute = employeeRoutes[0] ?? null;
  const primaryPass = userPasses[0] ?? null;

  return {
    id: raw.id ?? '',
    userId: raw.user_id ?? '',
    organizationId: raw.organization_id ?? '',
    corporateEmail: raw.corporate_email ?? '',
    isCorporateEmailVerified: Boolean(raw.is_corporate_email_verified),
    isActive: Boolean(raw.is_active),
    assignedRouteId: raw.assigned_route ?? primaryRoute?.assigned_route ?? null,
    assignedRouteName: primaryRoute?.route?.name ?? '',
    assignedRouteCode: primaryRoute?.route?.route_code ?? null,
    passId: primaryPass?.pass_id ?? null,
    passName: primaryPass?.pass?.name ?? '',
    passStatus: primaryPass?.status ?? '',
    ridesRemaining: primaryPass?.rides_remaining ?? null,
    user: {
      id: user.id ?? raw.user_id ?? '',
      name: user.name ?? '',
      email: user.email ?? '',
      phoneNumber: user.phone_number ?? '',
      accountStatus: user.account_status ?? '',
      isOnline: Boolean(user.is_online),
    },
    employeeRoutes,
    userPasses,
    createdAt: raw.createdAt ?? raw.created_at ?? null,
    updatedAt: raw.updatedAt ?? raw.updated_at ?? null,
  };
}

export function normalizeEmployeeList(response) {
  const data = response?.data ?? {};
  return {
    organization: data.organization ?? null,
    employees: Array.isArray(data.employees) ? data.employees.map(normalizeEmployee) : [],
    pagination: data.pagination ?? { current_page: 1, total_pages: 1, total_items: 0 },
  };
}

export function normalizeEmployeeDetail(response) {
  return normalizeEmployee(response?.data ?? response ?? {});
}
