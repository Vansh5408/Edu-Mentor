import api from "./apiClient";

export const aiopsApi = {
  registerModel: async (data) => {
    const response = await api.post('/aiops/models', data);
    return response.data;
  },
  
  getServices: async () => {
    const response = await api.get('/aiops/services');
    return response.data;
  },
  
  createPrompt: async (data) => {
    const response = await api.post('/aiops/prompts', data);
    return response.data;
  },
  
  getUsageMetrics: async () => {
    const response = await api.get('/aiops/usage');
    return response.data;
  },
  
  getEvaluations: async () => {
    const response = await api.get('/aiops/evaluation');
    return response.data;
  },
  
  createPolicy: async (data) => {
    const response = await api.post('/aiops/policy', data);
    return response.data;
  },
  
  getDashboard: async () => {
    const response = await api.get('/aiops/dashboard');
    return response.data;
  }
};
