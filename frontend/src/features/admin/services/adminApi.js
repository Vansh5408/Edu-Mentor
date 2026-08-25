import apiClient from '../../../services/apiClient';

export const adminApi = {
  getDashboardStats: () => apiClient.get('/admin/dashboard'),
  
  getUsers: (role) => apiClient.get(`/admin/users${role ? `?role=${role}` : ''}`),
  suspendUser: (id) => apiClient.put(`/admin/users/${id}/suspend`),
  
  getPendingCourses: () => apiClient.get('/admin/courses/pending'),
  approveCourse: (id) => apiClient.put(`/admin/courses/${id}/approve`),
  
  getAuditLogs: () => apiClient.get('/admin/audit-logs')
};
