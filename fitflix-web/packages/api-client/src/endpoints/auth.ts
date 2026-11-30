import { apiClient } from '../client';
import type { LoginDto, RegisterDto, User } from '../types';

export const authEndpoints = {
  login: (data: LoginDto, context?: string) =>
    apiClient.post<{ user: User; accessToken: string }>('/auth/login', data, {
      requiresAuth: false,
      ...(context && { headers: { 'X-App-Context': context } }),
    }),

  register: (data: RegisterDto) =>
    apiClient.post<{ user: User; accessToken: string }>('/auth/register', data, {
      requiresAuth: false,
    }),

  me: () =>
    apiClient.get<User>('/auth/me'),

  logout: () =>
    apiClient.post<void>('/auth/logout', {}),

  verifyEmail: (token: string) =>
    apiClient.post<void>('/auth/verify-email', { token }, { requiresAuth: false }),

  forgotPassword: (email: string) =>
    apiClient.post<void>('/auth/forgot-password', { email }, { requiresAuth: false }),

  resetPassword: (token: string, newPassword: string) =>
    apiClient.post<void>('/auth/reset-password', { token, newPassword }, {
      requiresAuth: false,
    }),
};
