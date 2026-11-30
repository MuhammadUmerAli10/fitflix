import { apiClient } from '../client';
import type { MeResponse, UpdateProfileDto, ProfileResponse } from '../types';

export const usersEndpoints = {
  getMe: () =>
    apiClient.get<MeResponse>('/me'),

  updateProfile: (data: UpdateProfileDto) =>
    apiClient.patch<ProfileResponse>('/me/profile', data),
};
