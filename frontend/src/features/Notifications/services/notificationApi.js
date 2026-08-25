import apiClient from '../../../services/apiClient';

export const notificationApi = {
  getNotifications: () => apiClient.get('/notifications'),
  markAsRead: (id) => apiClient.put(`/notifications/${id}/read`),
  markAllAsRead: () => apiClient.put('/notifications/read-all'),
  deleteNotification: (id) => apiClient.delete(`/notifications/${id}`),
  
  getAnnouncements: () => apiClient.get('/notifications/announcements'),
  
  
  createNotification: (data) => apiClient.post('/notifications', data),
  createAnnouncement: (data) => apiClient.post('/notifications/announcements', data)
};
