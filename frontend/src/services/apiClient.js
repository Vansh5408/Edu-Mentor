import axios from 'axios';

const normalizeApiBaseUrl = (rawUrl) => {
  const clean = rawUrl.trim().replace(/\/+$/, '');
  if (!clean) return '';
  if (/\/api\/v1$/i.test(clean)) return clean;
  if (/\/api$/i.test(clean)) return `${clean}/v1`;
  return `${clean}/api/v1`;
};

const resolveApiBaseUrl = () => {
  const envUrl = import.meta.env.VITE_API_URL?.trim();
  if (envUrl) {
    const normalized = normalizeApiBaseUrl(envUrl);
    if (normalized) return normalized;
  }
  if (import.meta.env.DEV) {
    return '/api/v1';
  }
  console.error(
    '[apiClient] VITE_API_URL is missing in this production build. Falling back to same-origin /api/v1 — set VITE_API_URL in your deployment environment.'
  );
  return '/api/v1';
};

export const API_BASE_URL = resolveApiBaseUrl();

export const SOCKET_BASE_URL = (() => {
  const envSocket = import.meta.env.VITE_SOCKET_URL?.trim();
  if (envSocket) return envSocket.replace(/\/+$/, '');
  if (/^https?:\/\//i.test(API_BASE_URL)) {
    return API_BASE_URL.replace(/\/api\/v1\/?$/i, '');
  }
  return typeof window !== 'undefined' ? window.location.origin : '';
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

export const isPublicPath = (pathname = '') => {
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
    url.includes('/auth/change-password') ||
    url.includes('/auth/verify-email') ||
    url.includes('/auth/resend-verification')
  );
};

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  timeout: 60000,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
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
          .post(`${API_BASE_URL}/auth/refresh`, {}, { withCredentials: true, timeout: 30000 })
          .then((res) => {
            const newToken = res.data?.data?.accessToken || res.data?.accessToken;
            if (!newToken) {
              throw new Error('Refresh response did not include an access token');
            }
            if (typeof window !== 'undefined') {
              localStorage.setItem('accessToken', newToken);
              window.dispatchEvent(new CustomEvent('auth:refreshed', { detail: { token: newToken } }));
            }
            apiClient.defaults.headers.common.Authorization = `Bearer ${newToken}`;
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
      const refreshStatus = refreshError?.response?.status;
      if (refreshStatus === 401 || refreshStatus === 403) {
        if (typeof window !== 'undefined') {
          localStorage.removeItem('accessToken');
        }
        delete apiClient.defaults.headers.common.Authorization;
        if (typeof window !== 'undefined') {
          const shouldRedirect = !isPublicPath(window.location.pathname);
          window.dispatchEvent(new CustomEvent('auth:expired', { detail: { redirect: shouldRedirect } }));
        }
      }
      return Promise.reject(refreshError);
    }
  }
);

export default apiClient;
