import apiClient from '../../../services/apiClient';

export const aiApi = {
  getConversations: () => apiClient.get('/ai/conversations'),
  getConversationDetails: (id) => apiClient.get(`/ai/conversations/${id}`),
  sendMessage: (data) => apiClient.post('/ai/chat', data),
  generateStudyPlan: (data) => apiClient.post('/ai/study-plan', data)
};
