import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ClassQueryDto } from '@fitflix/api-client';

interface FilterState {
  filters: ClassQueryDto;
  _hasHydrated: boolean;
  setFilter: <K extends keyof ClassQueryDto>(key: K, value: ClassQueryDto[K]) => void;
  setFilters: (filters: Partial<ClassQueryDto>) => void;
  resetFilters: () => void;
  setHasHydrated: (state: boolean) => void;
}

const defaultFilters: ClassQueryDto = {
  page: 1,
  pageSize: 20,
};

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      filters: defaultFilters,
      _hasHydrated: false,

      setHasHydrated: (state: boolean) => set({ _hasHydrated: state }),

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
    }),
    {
      name: 'fitflix-class-filters',
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
