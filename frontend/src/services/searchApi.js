import api from "./apiClient";

export const searchApi = {
  globalSearch: async (q, filters) => {
    
    const response = await api.get('/search/v2', { params: { q, filters: JSON.stringify(filters) } });
    return response.data;
  },
  
  getSuggestions: async (q) => {
    const response = await api.get('/search/v2/suggestions', { params: { q } });
    return response.data;
  },
  
  getKnowledgeGraph: async (nodeId) => {
    const response = await api.get('/search/graph', { params: { nodeId } });
    return response.data;
  },
  
  getRecommendations: async (nodeId) => {
    const response = await api.get('/search/v2/recommendations', { params: { nodeId } });
    return response.data;
  },
  
  getAnalytics: async () => {
    const response = await api.get('/search/v2/analytics');
    return response.data;
  }
};
