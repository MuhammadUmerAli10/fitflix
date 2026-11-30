import { useQuery } from "@tanstack/react-query";
import { api } from "@fitflix/api-client";

export function useFilterOptions() {
  return useQuery({
    queryKey: ["filter-options"],
    queryFn: () => api.classes.getFilterOptions(),
    staleTime: 24 * 60 * 60 * 1000,
  });
}
