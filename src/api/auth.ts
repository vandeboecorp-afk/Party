/** Auth API — talks to the backend JWT endpoints. */
import { api, setTokens, clearTokens } from './client';

export interface AuthUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'customer' | 'admin';
}

interface AuthResponse {
  user: AuthUser;
  accessToken: string;
  refreshToken: string;
}

export async function register(payload: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}): Promise<AuthUser> {
  const { data } = await api.post<{ data: AuthResponse }>('/auth/register', payload);
  setTokens(data.data.accessToken, data.data.refreshToken);
  return data.data.user;
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const { data } = await api.post<{ data: AuthResponse }>('/auth/login', { email, password });
  setTokens(data.data.accessToken, data.data.refreshToken);
  return data.data.user;
}

export async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<{ data: AuthUser }>('/auth/me');
  return data.data;
}

export function logout(): void {
  clearTokens();
}
