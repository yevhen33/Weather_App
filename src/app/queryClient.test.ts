import { QueryClient } from '@tanstack/react-query';
import {
  persistQueryClientRestore,
  persistQueryClientSave
} from '@tanstack/react-query-persist-client';
import { HttpError, InvalidResponseError } from '../api/http';
import {
  createPersistOptions,
  createQueryClient,
  isUnexpectedQueryError,
  QUERY_CACHE_STORAGE_KEY,
  shouldPersistQuery
} from './queryClient';
import { CURRENT_PLACE_QUERY_KEY } from '../hooks/queries';

function getRetry() {
  const retry = createQueryClient().getDefaultOptions().queries?.retry;
  if (typeof retry !== 'function') throw new Error('Expected a retry function');
  return retry;
}

describe('isUnexpectedQueryError', () => {
  it('reports API shape changes and bugs, not HTTP, network or cancellation errors', () => {
    expect(isUnexpectedQueryError(new InvalidResponseError('https://x', 'bad'))).toBe(true);
    expect(isUnexpectedQueryError(new TypeError('Cannot read properties of undefined'))).toBe(true);
    expect(isUnexpectedQueryError(new HttpError(404, 'Not found'))).toBe(false);
    expect(isUnexpectedQueryError(new HttpError(503, 'Unavailable'))).toBe(false);
    expect(isUnexpectedQueryError(new TypeError('Failed to fetch'))).toBe(false);
    expect(isUnexpectedQueryError(new DOMException('Aborted', 'AbortError'))).toBe(false);
  });
});

describe('createQueryClient retry policy', () => {
  it('does not retry client errors', () => {
    expect(getRetry()(0, new HttpError(404, 'Not found'))).toBe(false);
  });

  it('does not retry malformed responses', () => {
    expect(getRetry()(0, new InvalidResponseError('https://x', 'bad'))).toBe(false);
  });

  it('retries server and network errors twice', () => {
    const retry = getRetry();
    expect(retry(0, new HttpError(503, 'Unavailable'))).toBe(true);
    expect(retry(1, new TypeError('Failed to fetch'))).toBe(true);
    expect(retry(2, new TypeError('Failed to fetch'))).toBe(false);
  });
});

function seed(client: QueryClient): void {
  client.setQueryData(['forecast', 50.45, 30.52, 7, 'celsius', 'ms', 'mm'], { ok: 'forecast' });
  client.setQueryData(['air-quality', 50.45, 30.52], { ok: 'air' });
  client.setQueryData(['place', 703448], { name: 'Kyiv' });
  client.setQueryData(CURRENT_PLACE_QUERY_KEY, { place: { name: 'Kyiv' } });
  client.setQueryData(['search', 'ky'], [{ name: 'Kyiv' }]);
}

describe('query cache persistence', () => {
  it('persists forecasts, air quality and places, but not searches', () => {
    const client = new QueryClient();
    seed(client);
    const persisted = client
      .getQueryCache()
      .getAll()
      .filter(shouldPersistQuery)
      .map(query => query.queryKey[0]);
    expect(persisted.sort()).toEqual(['air-quality', 'current-place', 'forecast', 'place']);
  });

  it('does not persist failed or pending queries', () => {
    const client = new QueryClient();
    const query = client.getQueryCache().build(client, { queryKey: ['forecast', 1] as const });
    expect(shouldPersistQuery(query)).toBe(false);
  });

  it('restores the saved forecast into a fresh client', async () => {
    const options = createPersistOptions(localStorage);
    const first = new QueryClient();
    seed(first);
    await persistQueryClientSave({ queryClient: first, ...options });

    // The sync persister writes on a throttle; wait for it to land.
    await vi.waitFor(() => expect(localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).not.toBeNull(), {
      timeout: 3000
    });
    expect(localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).not.toContain('"search"');

    const second = new QueryClient();
    await persistQueryClientRestore({ queryClient: second, ...options });
    expect(second.getQueryData(['forecast', 50.45, 30.52, 7, 'celsius', 'ms', 'mm'])).toEqual({
      ok: 'forecast'
    });
    expect(second.getQueryData(['search', 'ky'])).toBeUndefined();
  });

  it('drops a cache saved by a different build', async () => {
    const first = new QueryClient();
    seed(first);
    await persistQueryClientSave({ queryClient: first, ...createPersistOptions(localStorage) });
    await vi.waitFor(() => expect(localStorage.getItem(QUERY_CACHE_STORAGE_KEY)).not.toBeNull(), {
      timeout: 3000
    });

    const second = new QueryClient();
    await persistQueryClientRestore({
      queryClient: second,
      ...createPersistOptions(localStorage),
      buster: 'another-build'
    });
    expect(second.getQueryData(['place', 703448])).toBeUndefined();
  });
});
