import { QueryClient } from '@tanstack/react-query';
import { HttpError } from '../api/http';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false,
        // Client errors (bad id, bad query) won't fix themselves; only retry network/5xx failures.
        retry: (failureCount, error) =>
          !(error instanceof HttpError && error.status >= 400 && error.status < 500) &&
          failureCount < 2
      }
    }
  });
}
