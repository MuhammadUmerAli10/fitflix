import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { StudioQueryDto } from '@fitflix/api-client';

interface StudioFilterState {
  filters: StudioQueryDto;
  setFilter: <K extends keyof StudioQueryDto>(key: K, value: StudioQueryDto[K]) => void;
  setFilters: (filters: Partial<StudioQueryDto>) => void;
  resetFilters: () => void;
  setLocation: (lat: number, lng: number, radiusKm?: number) => void;
  clearLocation: () => void;
}

const defaultFilters: StudioQueryDto = {
  page: 1,
  pageSize: 20,
};

export const useStudioFilterStore = create<StudioFilterState>()(
  persist(
    (set) => ({
      filters: defaultFilters,

      setFilter: (key, value) =>
        set((state) => {
          const newFilters = { ...state.filters, [key]: value };
          if (key !== 'page') {
            newFilters.page = 1;
          }
          return { filters: newFilters };
        }),

      setFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters, page: 1 },
        })),

      resetFilters: () =>
        set({ filters: defaultFilters }),

      setLocation: (lat, lng, radiusKm = 10) =>
        set((state) => ({
          filters: { ...state.filters, lat, lng, radiusKm, page: 1 },
        })),

      clearLocation: () =>
        set((state) => {
          const { lat, lng, radiusKm, ...rest } = state.filters;
          return { filters: { ...rest, page: 1 } };
        }),
    }),
    {
      name: 'fitflix-studio-filters',
    }
  )
);
