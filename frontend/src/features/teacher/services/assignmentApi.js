import apiClient from '../../../services/apiClient';

export const assignmentApi = {
  getAssignments: () => apiClient.get('/assignments'),
  getTeacherAssignments: () => apiClient.get('/assignments'),
  createAssignment: (data) => apiClient.post('/assignments', data),
  updateAssignment: (id, data) => apiClient.put(`/assignments/${id}`, data),
  deleteAssignment: (id) => apiClient.delete(`/assignments/${id}`),
  getSubmissions: (assignmentId) => apiClient.get(`/assignments/${assignmentId}/submissions`),
  gradeSubmission: (submissionId, data) => apiClient.put(`/assignments/submissions/${submissionId}/grade`, data),
};
