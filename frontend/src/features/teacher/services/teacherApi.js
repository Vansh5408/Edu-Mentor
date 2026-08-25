import apiClient from '../../../services/apiClient';

export const teacherApi = {
  getDashboardStats: () => apiClient.get('/teacher/dashboard'),
  getStudents: () => apiClient.get('/teacher/students'),
  
  getAssignments: () => apiClient.get('/assignments'),
  createAssignment: (data) => apiClient.post('/assignments', data, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  updateAssignment: (id, data) => apiClient.put(`/assignments/${id}`, data),
  deleteAssignment: (id) => apiClient.delete(`/assignments/${id}`)
};
