import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './errors';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error: unknown) => {
        // Don't retry on client errors (4xx)
        if (error instanceof ApiError && error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
          return false;
        }
        // Retry up to 3 times for network errors
        return failureCount < 3;
      },
      refetchOnWindowFocus: false, // Avoid excessive refetching
    },
    mutations: {
      onError: (_error: unknown) => {
        // Error notifications will be handled by individual mutations
        // using @fitflix/ui toast system when needed
      },
    },
  },
});
