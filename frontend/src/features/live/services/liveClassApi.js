import apiClient from '../../../services/apiClient';

export const liveClassApi = {
  
  getLiveClasses: () => apiClient.get('/live-classes'),
  getLiveClassDetails: (id) => apiClient.get(`/live-classes/${id}`),

  
  createLiveClass: (data) => apiClient.post('/live-classes', data),
  startLiveClass: (id) => apiClient.post(`/live-classes/${id}/start`),
  endLiveClass: (id) => apiClient.post(`/live-classes/${id}/end`),
  getAttendanceReport: (id) => apiClient.get(`/live-classes/${id}/attendance`),

  
  joinSession: (id) => apiClient.post(`/live-classes/${id}/join`),
  leaveSession: (id) => apiClient.post(`/live-classes/${id}/leave`),
};
