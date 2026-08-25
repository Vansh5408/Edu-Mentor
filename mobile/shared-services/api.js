import axios from 'axios';
import { getAuthToken, clearAuthData } from './offlineStorage';


const BASE_URL = 'https://api.edumentor.com/api/v1';

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
});

api.interceptors.request.use(async (config) => {
    const token = await getAuthToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            
            await clearAuthData();
            
        }
        return Promise.reject(error);
    }
);

export default api;
