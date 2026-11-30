import { apiClient } from '../client';
import type {
  StudioDashboardResponse,
  StudioClassType,
  StudioClass,
  CreateStudioClassDto,
  UpdateStudioClassDto,
  StudioClassFilters,
  StudioBooking,
  StudioBookingFilters,
  Instructor,
  CreateInstructorDto,
  UpdateInstructorDto,
  StudioManagedLocation,
  CreateLocationDto,
  UpdateLocationDto,
  StudioSettings,
  UpdateStudioSettingsDto,
  PaginatedResponse,
} from '../types';
import { buildParams } from './utils';

export const studioManagementEndpoints = {
  // Dashboard
  getDashboard: () =>
    apiClient.get<StudioDashboardResponse>('/studio/dashboard'),

  // Class Types
  getClassTypes: () =>
    apiClient.get<StudioClassType[]>('/studio/class-types'),

  // Classes
  getClasses: (filters?: StudioClassFilters) =>
    apiClient.get<PaginatedResponse<StudioClass>>(`/studio/classes${buildParams(filters)}`),

  getClass: (id: string) =>
    apiClient.get<StudioClass>(`/studio/classes/${id}`),

  createClass: (data: CreateStudioClassDto) =>
    apiClient.post<StudioClass>('/studio/classes', data),

  updateClass: (id: string, data: UpdateStudioClassDto) =>
    apiClient.patch<StudioClass>(`/studio/classes/${id}`, data),

  deleteClass: (id: string, reason?: string) =>
    apiClient.delete<void>(`/studio/classes/${id}`, reason ? { reason } : undefined),

  // Bookings
  getBookings: (filters?: StudioBookingFilters) =>
    apiClient.get<PaginatedResponse<StudioBooking>>(`/studio/bookings${buildParams(filters)}`),

  checkInBooking: (bookingId: string) =>
    apiClient.post<void>(`/studio/bookings/${bookingId}/check-in`, {}),

  markNoShow: (bookingId: string) =>
    apiClient.post<void>(`/studio/bookings/${bookingId}/no-show`, {}),

  cancelBooking: (bookingId: string) =>
    apiClient.delete<void>(`/studio/bookings/${bookingId}`),

  // Instructors
  getInstructors: () =>
    apiClient.get<Instructor[]>('/studio/instructors'),

  createInstructor: (data: CreateInstructorDto) =>
    apiClient.post<Instructor>('/studio/instructors', data),

  updateInstructor: (id: string, data: UpdateInstructorDto) =>
    apiClient.patch<Instructor>(`/studio/instructors/${id}`, data),

  // Locations
  getLocations: () =>
    apiClient.get<StudioManagedLocation[]>('/studio/locations'),

  createLocation: (data: CreateLocationDto) =>
    apiClient.post<StudioManagedLocation>('/studio/locations', data),

  updateLocation: (id: string, data: UpdateLocationDto) =>
    apiClient.patch<StudioManagedLocation>(`/studio/locations/${id}`, data),

  // Settings
  getSettings: () =>
    apiClient.get<StudioSettings>('/studio/settings'),

  updateSettings: (data: UpdateStudioSettingsDto) =>
    apiClient.patch<StudioSettings>('/studio/settings', data),

};
