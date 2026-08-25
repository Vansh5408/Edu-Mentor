import apiClient from '../../../services/apiClient';

export const gamificationApi = {
  getProfile: () => apiClient.get('/gamification/profile'),
  getLeaderboard: (limit = 10) => apiClient.get(`/gamification/leaderboard?limit=${limit}`),
  getTransactions: () => apiClient.get('/gamification/transactions'),
  
  
  testAwardXP: (actionType) => apiClient.post('/gamification/test-award', { actionType })
};
