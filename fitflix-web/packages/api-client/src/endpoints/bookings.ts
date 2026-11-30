import { apiClient } from '../client';
import type { Booking, CreateBookingDto, BookingFilters, PaginatedResponse, CancellationResponse } from '../types';

export const bookingsEndpoints = {
  create: (data: CreateBookingDto) =>
    apiClient.post<Booking>('/bookings', data),

  getMyBookings: (filters?: BookingFilters) => {
    const params = new URLSearchParams();
    if (filters?.timeframe) params.append('timeframe', filters.timeframe);
    if (filters?.status) params.append('status', filters.status);
    if (filters?.dateFrom) params.append('dateFrom', filters.dateFrom);
    if (filters?.dateTo) params.append('dateTo', filters.dateTo);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.pageSize) params.append('pageSize', filters.pageSize.toString());

    const queryString = params.toString();
    return apiClient.get<PaginatedResponse<Booking>>(`/me/bookings${queryString ? `?${queryString}` : ''}`);
  },

  getById: (id: string) =>
    apiClient.get<Booking>(`/bookings/${id}`),

  cancel: (id: string) =>
    apiClient.delete<CancellationResponse>(`/bookings/${id}`),

  checkIn: (id: string) =>
    apiClient.post<void>(`/bookings/${id}/check-in`, {}),
};
