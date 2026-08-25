import apiClient from '../../../services/apiClient';

export const assignmentApi = {
  
  createAssignment: (data) => apiClient.post('/assignments', data),
  getTeacherAssignments: () => apiClient.get('/assignments'),
  getSubmissions: (assignmentId) => apiClient.get(`/assignments/${assignmentId}/submissions`),
  gradeSubmission: (submissionId, data) => apiClient.put(`/assignments/submissions/${submissionId}/grade`, data),
  
  
  getStudentAssignments: () => apiClient.get('/student/assignments'),
  getStudentSubmissions: () => apiClient.get('/student/assignments/submissions'),
  submitAssignment: (id, formData) => apiClient.post(`/student/assignments/${id}/submit`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};
