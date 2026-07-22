/**
 * Axios client for the Party Planet Brandon backend (Express API).
 *
 * This is separate from `src/lib/woocommerce.ts`, which talks to the public
 * WooCommerce Store API directly for product/cart reads. This client is for
 * operations that must go through our own server: authentication, order
 * creation, Stripe payment intents, and service-booking inquiries.
 */

import axios, { AxiosError, type AxiosInstance } from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ACCESS_TOKEN_KEY = 'ppb_access_token';
const REFRESH_TOKEN_KEY = 'ppb_refresh_token';

export function getAccessToken(): string | null {
  try { return localStorage.getItem(ACCESS_TOKEN_KEY); } catch { return null; }
}
export function getRefreshToken(): string | null {
  try { return localStorage.getItem(REFRESH_TOKEN_KEY); } catch { return null; }
}
export function setTokens(accessToken: string, refreshToken?: string): void {
  try {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } catch { /* storage unavailable */ }
}
export function clearTokens(): void {
  try {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  } catch { /* storage unavailable */ }
}

export const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: true,
});

// Attach the access token to every request.
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// On a 401, try a one-time refresh, then replay the original request.
let refreshing: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const { data } = await axios.post(`${API_URL}/api/auth/refresh`, { refreshToken });
    const accessToken = data?.data?.accessToken as string | undefined;
    const newRefresh = data?.data?.refreshToken as string | undefined;
    if (accessToken) {
      setTokens(accessToken, newRefresh);
      return accessToken;
    }
    return null;
  } catch {
    clearTokens();
    return null;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as (typeof error.config & { _retried?: boolean }) | undefined;
    if (error.response?.status === 401 && original && !original._retried) {
      original._retried = true;
      refreshing = refreshing ?? refreshAccessToken();
      const newToken = await refreshing;
      refreshing = null;
      if (newToken) {
        original.headers = original.headers ?? {};
        original.headers.Authorization = `Bearer ${newToken}`;
        return api.request(original);
      }
    }
    return Promise.reject(normalizeError(error));
  },
);

export interface ApiErrorShape {
  code: string;
  message: string;
  details?: unknown;
  status: number;
}

function normalizeError(error: AxiosError): ApiErrorShape {
  const body = error.response?.data as { error?: { code?: string; message?: string; details?: unknown } } | undefined;
  return {
    code: body?.error?.code ?? 'network_error',
    message: body?.error?.message ?? error.message ?? 'Request failed',
    details: body?.error?.details,
    status: error.response?.status ?? 0,
  };
}

export { API_URL };
