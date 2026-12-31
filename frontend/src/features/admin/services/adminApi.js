import apiClient from '../../../services/apiClient';

export const adminApi = {
  getDashboardStats: () => apiClient.get('/admin/dashboard'),

  getUsers: (role) => apiClient.get(`/admin/users${role ? `?role=${encodeURIComponent(role)}` : ''}`),
  suspendUser: (id) => apiClient.put(`/admin/users/${id}/suspend`),
  activateUser: (id) => apiClient.put(`/admin/users/${id}/activate`),
  updateUserRole: (id, role) => apiClient.put(`/admin/users/${id}/role`, { role }),
  updateUserStatus: (id, status) => apiClient.put(`/admin/users/${id}/status`, { status }),

  getPendingCourses: () => apiClient.get('/admin/courses/pending'),
  approveCourse: (id) => apiClient.put(`/admin/courses/${id}/approve`),

  getAuditLogs: () => apiClient.get('/admin/audit-logs'),
  createAnnouncement: (data) => apiClient.post('/notifications/announcements', data),
};
