import axios from 'axios';

const resolveApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL?.trim();
  if (envUrl) {
    const clean = envUrl.replace(/\/+$/, '');
    return clean.endsWith('/api/v1') ? clean : `${clean}/api/v1`;
  }
  if (import.meta.env.DEV) {
    return '/api/v1';
  }
  return 'http://localhost:5000/api/v1';
};

export const API_BASE_URL = resolveApiBaseUrl();

export const SOCKET_BASE_URL = (() => {
  const envSocket = import.meta.env.VITE_SOCKET_URL?.trim();
  if (envSocket) return envSocket.replace(/\/+$/, '');
  if (API_BASE_URL.startsWith('http')) {
    return API_BASE_URL.replace(/\/api\/v1\/?$/, '');
  }
  return typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5000';
})();

const PUBLIC_PATH_PREFIXES = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/verify',
  '/unauthorized',
  '/courses',
  '/about',
  '/contact',
  '/pricing',
  '/faq',
  '/blog',
  '/announcements',
];

const isPublicPath = (pathname = '') => {
  if (pathname === '/' || pathname === '') return true;
  return PUBLIC_PATH_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
};

const isAuthEndpoint = (url = '') => {
  return (
    url.includes('/auth/login') ||
    url.includes('/auth/register') ||
    url.includes('/auth/refresh') ||
    url.includes('/auth/logout') ||
    url.includes('/auth/forgot-password') ||
    url.includes('/auth/reset-password') ||
    url.includes('/auth/verify-email')
  );
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 15000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    if (
      status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      isAuthEndpoint(requestUrl)
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = axios
          .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true, timeout: 10000 })
          .then((res) => {
            const newToken = res.data?.data?.accessToken || res.data?.accessToken;
            if (!newToken) {
              throw new Error('Refresh response did not include an access token');
            }
            localStorage.setItem('accessToken', newToken);
            apiClient.defaults.headers.common.Authorization = `Bearer ${newToken}`;
            window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: { token: newToken } }));
            return newToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const newToken = await refreshPromise;
      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return apiClient(originalRequest);
    } catch (refreshError) {
      localStorage.removeItem('accessToken');
      delete apiClient.defaults.headers.common.Authorization;
      window.dispatchEvent(new CustomEvent('auth:expired'));

      if (typeof window !== 'undefined' && !isPublicPath(window.location.pathname)) {
        window.location.assign('/login');
      }
      return Promise.reject(refreshError);
    }
  }
);

export default apiClient;
