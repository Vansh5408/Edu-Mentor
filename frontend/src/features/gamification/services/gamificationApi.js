import apiClient from '../../../services/apiClient';

export const gamificationApi = {
  getProfile: () => apiClient.get('/gamification/profile'),
  getLeaderboard: (limit = 10) => apiClient.get(`/gamification/leaderboard?limit=${limit}`),
  getBadges: () => apiClient.get('/gamification/badges'),
  getRewards: () => apiClient.get('/gamification/rewards'),
  addXP: (payload) => apiClient.post('/gamification/xp', payload),
};
