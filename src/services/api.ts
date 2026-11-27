import axios, { InternalAxiosRequestConfig } from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'https://api.exemple.com';

const api = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

let sessionExpired: (() => void) | undefined;
let refreshRequest: Promise<boolean> | null = null;
let sessionVersion = 0;
let tokenChanges: Promise<unknown> = Promise.resolve();

function updateTokens<T>(operation: () => Promise<T>): Promise<T> {
  const pending = tokenChanges.then(operation, operation);
  tokenChanges = pending;
  return pending;
}

export function setSessionExpiredHandler(handler?: () => void) {
  sessionExpired = handler;
}

export async function clearTokens() {
  sessionVersion += 1;
  try {
    await updateTokens(() => Promise.all([
        SecureStore.deleteItemAsync('jwt_token'),
        SecureStore.deleteItemAsync('refresh_token')
      ]));
  } finally {
    sessionExpired?.();
  }
}

const refreshAccessToken = async () => {
  const version = sessionVersion;
  try {
    const refreshToken = await SecureStore.getItemAsync('refresh_token');
    if (!refreshToken) return false;
    const response = await api.post('/auth/refresh', { refreshToken });
    const { token } = response.data;
    return await updateTokens(async () => {
      if (version !== sessionVersion) return false;
      await SecureStore.setItemAsync('jwt_token', token);
      return version === sessionVersion;
    });
  } catch {
    await SecureStore.deleteItemAsync('refresh_token').catch(() => {});
    return false;
  }
};

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('jwt_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    config.headers.delete('Authorization');
  }
  return config;
});

type RetryConfig = InternalAxiosRequestConfig & { retried?: boolean };

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as RetryConfig | undefined;
    const isAuthentication = config?.url === '/auth/login' || config?.url === '/auth/register';
    if (error.response?.status === 401 && config && !isAuthentication && config.url !== '/auth/refresh') {
      if (!config.retried) {
        config.retried = true;
        if (!refreshRequest) {
          refreshRequest = refreshAccessToken().finally(() => { refreshRequest = null; });
        }
        if (await refreshRequest) return api(config);
      }
      await clearTokens();
    }
    return Promise.reject(error);
  }
);

export default api;
