
import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {

      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      retry: (failureCount, error: unknown) => {

        if (error && typeof error === 'object' && 'response' in error) {
          const response = (error as { response: { status: number } }).response;
          if (response.status >= 400 && response.status < 500) {
            return false;
          }
        }

        return failureCount < 3;
      },
      refetchOnWindowFocus: false, // Disable refetch on window focus
      refetchOnReconnect: true, // Refetch when reconnecting to network
    },
    mutations: {

      retry: false, // Don't retry mutations by default
    },
  },
});
