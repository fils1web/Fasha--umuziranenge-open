import axios from 'axios';
import { API_URL, API_TIMEOUT } from '../utils/constants';
import { getAuthToken, storeAuthToken, getRefreshToken, storeRefreshToken, clearAllSecure } from '../utils/security';

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

const api = axios.create({
  baseURL: API_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

api.interceptors.request.use(
  async config => {
    const token = await getAuthToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  error => Promise.reject(error),
);

api.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(token => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch(err => Promise.reject(err));
      }
      originalRequest._retry = true;
      isRefreshing = true;
      try {
        const refreshToken = await getRefreshToken();
        if (!refreshToken) {
          await clearAllSecure();
          isRefreshing = false;
          return Promise.reject(error);
        }
        const response = await axios.post(`${API_URL}/auth/refresh`, {
          refreshToken,
        });
        const { token: newToken, refreshToken: newRefreshToken } = response.data;
        await storeAuthToken(newToken);
        await storeRefreshToken(newRefreshToken);
        processQueue(null, newToken);
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        await clearAllSecure();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    if (error.code === 'ECONNABORTED') {
      error.isTimeout = true;
    }
    if (!error.response) {
      error.isNetworkError = true;
    }
    return Promise.reject(error);
  },
);

export function isOnline() {
  return api.defaults.baseURL && navigator.onLine !== false;
}

export default api;
