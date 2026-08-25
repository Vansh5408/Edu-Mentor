import api from "./apiClient";

export const privacyApi = {
  getProfile: async () => {
    const response = await api.get('/privacy/profile');
    return response.data;
  },
  
  createConsent: async (data) => {
    const response = await api.post('/privacy/consent', data);
    return response.data;
  },
  
  getRequests: async () => {
    const response = await api.get('/privacy/requests');
    return response.data;
  },
  
  createRequest: async (data) => {
    const response = await api.post('/privacy/request', data);
    return response.data;
  },
  
  getAuditLogs: async () => {
    const response = await api.get('/privacy/audit');
    return response.data;
  },
  
  createPolicy: async (data) => {
    const response = await api.post('/privacy/policy', data);
    return response.data;
  },
  
  getComplianceDashboard: async () => {
    const response = await api.get('/privacy/compliance');
    return response.data;
  }
};
