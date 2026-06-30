import axios, { AxiosError, type AxiosInstance } from 'axios';
import { SecureStore } from './secureStorage';
import { env, STORAGE_KEYS } from '../config/env';
import type { ApiError, ApiResponse } from '../types/api';

/**
 * Configured axios instance.
 * - Request interceptor attaches the Bearer token from SecureStore.
 * - Response interceptor unwraps the API envelope and normalises errors.
 */
export const api: AxiosInstance = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/** Optional hook invoked when the API returns 401 (lets the auth store log out). */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(handler: () => void): void {
  onUnauthorized = handler;
}

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync(STORAGE_KEYS.accessToken);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string; details?: unknown }>) => {
    if (error.response?.status === 401) {
      onUnauthorized?.();
    }

    const normalised: ApiError = {
      message:
        error.response?.data?.message ??
        (error.code === 'ECONNABORTED'
          ? 'Request timed out. Please check your connection.'
          : error.message === 'Network Error'
            ? 'Cannot reach the server. Check your network or API URL.'
            : 'Something went wrong. Please try again.'),
      statusCode: error.response?.status,
      details: error.response?.data?.details,
    };
    return Promise.reject(normalised);
  },
);

/** Helper that unwraps `{ success, data }` and returns the data payload. */
export async function unwrap<T>(promise: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  const res = await promise;
  return res.data.data;
}

/** Helper that returns both data and meta (for paginated endpoints). */
export async function unwrapWithMeta<T>(
  promise: Promise<{ data: ApiResponse<T> }>,
): Promise<{ data: T; meta: ApiResponse<T>['meta'] }> {
  const res = await promise;
  return { data: res.data.data, meta: res.data.meta };
}

export { SecureStore, STORAGE_KEYS };
