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
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  refresh: async () => {
    const response = await apiClient.post('/auth/refresh');
    return response.data;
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
  },

  changePassword: async (oldPassword, newPassword) => {
    const response = await apiClient.post('/auth/change-password', { oldPassword, newPassword });
    return response.data;
  },

  verifyEmail: async (token) => {
    const response = await apiClient.get('/auth/verify-email', { params: { token } });
    return response.data;
  },

  verifyEmailOtp: async (email, otp, role) => {
    const response = await apiClient.post('/auth/verify-email', { email, otp, role });
    return response.data;
  },

  resendVerification: async (email, role) => {
    const response = await apiClient.post('/auth/resend-verification', { email, role });
    return response.data;
  },
};

export default authService;
