import { apiClient } from '../client';
import type { ClassQueryDto, PaginatedResponse, ClassSlotResponse, ClassSlotDetailResponse, FilterOptionsResponse } from '../types';

export const classesEndpoints = {
  list: (query?: ClassQueryDto) => {
    const params = new URLSearchParams();
    if (query?.page) params.append('page', query.page.toString());
    if (query?.pageSize) params.append('pageSize', query.pageSize.toString());
    if (query?.lat) params.append('lat', query.lat.toString());
    if (query?.lng) params.append('lng', query.lng.toString());
    if (query?.radiusKm) params.append('radiusKm', query.radiusKm.toString());
    if (query?.search) params.append('search', query.search);
    if (query?.city) params.append('city', query.city);
    if (query?.category?.length) params.append('category', query.category.join(','));
    if (query?.level?.length) params.append('level', query.level.join(','));
    if (query?.classFormat?.length) params.append('classFormat', query.classFormat.join(','));
    if (query?.date) params.append('date', query.date);
    if (query?.dateFrom) params.append('dateFrom', query.dateFrom);
    if (query?.dateTo) params.append('dateTo', query.dateTo);
    if (query?.timeFrom) params.append('timeFrom', query.timeFrom);
    if (query?.timeTo) params.append('timeTo', query.timeTo);
    if (query?.creditCostMin) params.append('creditCostMin', query.creditCostMin.toString());
    if (query?.creditCostMax) params.append('creditCostMax', query.creditCostMax.toString());
    if (query?.hasAvailability !== undefined) params.append('hasAvailability', query.hasAvailability.toString());

    const queryString = params.toString();
    return apiClient.get<PaginatedResponse<ClassSlotResponse>>(
      `/classes${queryString ? `?${queryString}` : ''}`,
      { requiresAuth: false }
    );
  },

  getById: (id: string) =>
    apiClient.get<ClassSlotDetailResponse>(`/classes/${id}`, { requiresAuth: false }),

  getFilterOptions: () =>
    apiClient.get<FilterOptionsResponse>('/filter-options', { requiresAuth: false }),
};
