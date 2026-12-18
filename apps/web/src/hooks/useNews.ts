import { useQuery } from '@tanstack/react-query';
import { fetchJson } from '../api/http';
import type { NewsResponse } from '../lib/newsSchema';

/** The server renews the list every 15 minutes, so asking more often brings nothing new. */
const STALE_TIME = 5 * 60 * 1000;

/** Important natural events around the world. The same for everyone: nothing about the user is sent. */
export function useNews() {
  return useQuery<NewsResponse>({
    queryKey: ['news'],
    staleTime: STALE_TIME,
    queryFn: ({ signal }) => fetchJson('/api/news', schemas => schemas.newsResponseSchema, signal)
  });
}
