import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL?.replace('localhost', '127.0.0.1') || 'http://127.0.0.1:5000/api/v1',
  withCredentials: true, 
});


apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await axios.post(
          `${(import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api/v1').replace('localhost', '127.0.0.1')}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        localStorage.setItem('accessToken', data.data.accessToken);
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${data.data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
