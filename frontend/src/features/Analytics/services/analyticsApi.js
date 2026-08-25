import apiClient from '../../../services/apiClient';

export const analyticsApi = {
  getDashboardSummary: () => apiClient.get('/analytics/dashboard'),
  getSubjectAnalytics: () => apiClient.get('/analytics/subjects'),
  getStudyTimeAnalytics: () => apiClient.get('/analytics/study-time'),
  getQuizHistory: () => apiClient.get('/analytics/quiz-history'),
  getRecommendations: () => apiClient.get('/analytics/recommendations')
};
