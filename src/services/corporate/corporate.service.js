import { apiClient } from '@/services/api/apiClient';
import { API_ENDPOINTS } from '@/services/api/apiEndpoints';

const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const corporateService = {
  listOrganizations: (query, options) =>
    apiClient.get(API_ENDPOINTS.corporate.organizations, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
  getOrganization: (organizationId, options) =>
    apiClient.get(API_ENDPOINTS.corporate.organizationDetail(organizationId), {
      headers: JSON_HEADERS,
      ...options,
    }),
  createOrganization: (data) => apiClient.post(API_ENDPOINTS.corporate.organizations, data),
  updateOrganization: (organizationId, data) =>
    apiClient.put(API_ENDPOINTS.corporate.organizationDetail(organizationId), data),
  exportOrganizations: (options) =>
    apiClient.get(API_ENDPOINTS.corporate.organizationsExport, {
      headers: JSON_HEADERS,
      ...options,
      responseType: 'blob',
    }),

  listEmployees: (organizationId, query, options) =>
    apiClient.get(API_ENDPOINTS.corporate.organizationEmployees(organizationId), {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 10, ...query },
      ...options,
    }),
  getEmployee: (employeeId, options) =>
    apiClient.get(API_ENDPOINTS.corporate.employeeDetail(employeeId), {
      headers: JSON_HEADERS,
      ...options,
    }),
  createEmployee: (data) => apiClient.post(API_ENDPOINTS.corporate.employees, data),
  updateEmployee: (employeeId, data) =>
    apiClient.put(API_ENDPOINTS.corporate.employeeDetail(employeeId), data),
  exportEmployees: (organizationId, options) =>
    apiClient.get(API_ENDPOINTS.corporate.employeesExport(organizationId), {
      headers: JSON_HEADERS,
      ...options,
      responseType: 'blob',
    }),

  bulkOnboardEmployees: (file, organizationId) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('organization_id', organizationId);
    return apiClient.post(API_ENDPOINTS.corporate.employeeBulkOnboard, formData);
  },
  assignEmployeeRoutes: (data) => apiClient.post(API_ENDPOINTS.corporate.employeeAssignRoute, data),
  assignEmployeePasses: (data) => apiClient.post(API_ENDPOINTS.corporate.employeeAssignPass, data),
  bulkAssignRoutes: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API_ENDPOINTS.corporate.employeeBulkAssignRoute, formData);
  },
  bulkAssignPasses: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post(API_ENDPOINTS.corporate.employeeBulkAssignPass, formData);
  },

  listOrganizationPasses: (query, options) =>
    apiClient.get(API_ENDPOINTS.passes.list, {
      headers: JSON_HEADERS,
      query: { page: 1, limit: 20, ...query },
      ...options,
    }),
};
