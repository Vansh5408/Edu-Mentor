import apiClient from '../../../services/apiClient';

export const parentApi = {
  getChildren: () => apiClient.get('/parents/children'),
  getStudentPerformance: (id) => apiClient.get(`/parents/children/${id}/performance`),
  linkStudent: (data) => apiClient.post('/parents/link-student', data)
};
