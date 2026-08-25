import apiClient from './apiClient';

const authService = {
  login: async (email, password, role) => {
    const response = await apiClient.post('/auth/login', { email, password, role });
    return response.data;
  },
  
  registerStudent: async (data) => {
    const response = await apiClient.post('/auth/register/student', data);
    return response.data;
  },

  registerTeacher: async (data) => {
    const response = await apiClient.post('/auth/register/teacher', data);
    return response.data;
  },

  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  getMe: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  forgotPassword: async (email, role) => {
    const response = await apiClient.post('/auth/forgot-password', { email, role });
    return response.data;
  },

  resetPassword: async (token, newPassword) => {
    const response = await apiClient.post('/auth/reset-password', { token, newPassword });
    return response.data;
  }
};

export default authService;
