import { onlineManager, QueryClient } from '@tanstack/react-query';
import { HttpError, InvalidResponseError } from '../api/http';

function isPermanentFailure(error: Error): boolean {
  if (error instanceof HttpError) return error.status >= 400 && error.status < 500;
  return error instanceof InvalidResponseError;
}

export function createQueryClient(): QueryClient {
  // React Query assumes "online" until the first offline event; start from the real state.
  if (typeof navigator !== 'undefined') onlineManager.setOnline(navigator.onLine);

  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        // Client errors (bad id, bad query) and malformed payloads won't fix themselves;
        // only retry network/5xx failures.
        retry: (failureCount, error) => !isPermanentFailure(error) && failureCount < 2
      }
    }
  });
}
