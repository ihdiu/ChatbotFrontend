import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { tokenStore } from '../auth/tokenStore';
import type { ApiErrorBody } from '../types/api';
import { UnexpectedResponseError } from './parsers';

declare module 'axios' {
  interface InternalAxiosRequestConfig { retried?: boolean }
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? 'https://mock-api-production-3d66e068.up.railway.app',
  timeout: 15_000,
});

const isLogin = (config?: InternalAxiosRequestConfig) => config?.url === '/api/auth/login';

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token && !isLogin(config)) config.headers.set('Authorization', `Bearer ${token}`);
  return config;
});

api.interceptors.response.use(undefined, async (error: unknown) => {
  if (!axios.isAxiosError(error)) throw error;
  const { config, response } = error;

  // A 401 on login means wrong credentials, not an expired session. A 401 for an
  // older token (a slow request finishing after re-login) is ignored.
  if (response?.status === 401 && !isLogin(config)) {
    const current = tokenStore.get();
    if (current && config?.headers.get('Authorization') === `Bearer ${current}`) tokenStore.clear('expired');
  }

  // Only GETs are safe to repeat automatically; chat POSTs are retried by the user.
  const transient = !response || response.status >= 500;
  if (config && config.method === 'get' && transient && !config.retried) {
    config.retried = true;
    return api.request(config);
  }
  throw error;
});

export function errorMessage(error: unknown): string {
  if (error instanceof UnexpectedResponseError) return error.message;
  if (error instanceof AxiosError) {
    const body = error.response?.data as Partial<ApiErrorBody> | undefined;
    if (body?.message) return body.message;
    if (!error.response) return 'Cannot reach the server. Check your connection and try again.';
    return `Request failed (${error.response.status}).`;
  }
  return 'Something went wrong.';
}
