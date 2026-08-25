import api from "./apiClient";

export const workflowApi = {
  getWorkflows: async () => {
    const response = await api.get('/workflows');
    return response.data;
  },
  
  createWorkflow: async (data) => {
    const response = await api.post('/workflows', data);
    return response.data;
  },
  
  executeWorkflow: async (id, payload) => {
    const response = await api.post(`/workflows/${id}/execute`, payload);
    return response.data;
  },
  
  getExecutionHistory: async () => {
    const response = await api.get('/workflows/executions');
    return response.data;
  },
  
  getAnalytics: async () => {
    const response = await api.get('/workflows/analytics');
    return response.data;
  },
  
  getApprovals: async () => {
    const response = await api.get('/workflows/approval');
    return response.data;
  },
  
  processApproval: async (id, data) => {
    const response = await api.post(`/workflows/approval/${id}`, data);
    return response.data;
  },
  
  getRules: async () => {
    const response = await api.get('/workflows/rules');
    return response.data;
  },
  
  createRule: async (data) => {
    const response = await api.post('/workflows/rules', data);
    return response.data;
  }
};
