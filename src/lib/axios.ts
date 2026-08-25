import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { env } from './env';

export const tokenStore = {
  getAccessToken: () => localStorage.getItem('aurora_access_token'),
  getRefreshToken: () => localStorage.getItem('aurora_refresh_token'),
  setTokens: (access: string, refresh: string) => {
    localStorage.setItem('aurora_access_token', access);
    localStorage.setItem('aurora_refresh_token', refresh);
  },
  clear: () => {
    localStorage.removeItem('aurora_access_token');
    localStorage.removeItem('aurora_refresh_token');
  },
  hasSession: () => Boolean(localStorage.getItem('aurora_access_token')),
};

export const apiClient = axios.create({
  baseURL: env.API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

// Request Interceptor: inject Bearer token
apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = tokenStore.getAccessToken();
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response Interceptor: auto refresh JWT on 401
let isRefreshing = false;
let failedQueue: Array<{ resolve: (val?: any) => void; reject: (err: any) => void }> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url?.includes('/auth/login') || originalRequest.url?.includes('/auth/refresh')) {
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = tokenStore.getRefreshToken();
      if (!refreshToken) {
        tokenStore.clear();
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(`${env.API_URL}/auth/refresh`, { refreshToken });
        const newAccess = data.accessToken || data.data?.accessToken;
        const newRefresh = data.refreshToken || data.data?.refreshToken || refreshToken;

        if (newAccess) {
          tokenStore.setTokens(newAccess, newRefresh);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          }
          processQueue(null, newAccess);
          return apiClient(originalRequest);
        }
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        tokenStore.clear();
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
