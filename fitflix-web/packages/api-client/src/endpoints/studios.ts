import { apiClient } from '../client';
import type { StudioDetailResponse, StudioListItem, StudioQueryDto, PaginatedResponse } from '../types';

export const studiosEndpoints = {
  list: (query?: StudioQueryDto) => {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', query.page.toString());
    if (query?.pageSize) params.append('pageSize', query.pageSize.toString());
    if (query?.lat) params.append('lat', query.lat.toString());
    if (query?.lng) params.append('lng', query.lng.toString());
    if (query?.radiusKm) params.append('radiusKm', query.radiusKm.toString());
    if (query?.search) params.append('search', query.search);
    if (query?.city) params.append('city', query.city);
    if (query?.category) params.append('category', query.category);
    if (query?.amenities?.length) params.append('amenities', query.amenities.join(','));

    const queryString = params.toString();
    return apiClient.get<PaginatedResponse<StudioListItem>>(
      `/studios${queryString ? `?${queryString}` : ''}`,
      { requiresAuth: false }
    );
  },
  getById: (idOrSlug: string) =>
    apiClient.get<StudioDetailResponse>(`/studios/${idOrSlug}`, { requiresAuth: false }),
};
