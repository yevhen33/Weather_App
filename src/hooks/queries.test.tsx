import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { onlineManager, QueryClientProvider } from '@tanstack/react-query';
import { useCurrentPlace } from './queries';
import { createTestQueryClient, jsonResponse } from '../test/utils';

function stubGeolocation() {
  vi.stubGlobal('navigator', {
    ...navigator,
    geolocation: {
      getCurrentPosition: (success: PositionCallback) =>
        success({ coords: { latitude: 1, longitude: 2 } } as GeolocationPosition)
    }
  });
}

afterEach(() => vi.unstubAllGlobals());

describe('useCurrentPlace', () => {
  it('does not cache a cancelled reverse geocode as "Your location"', async () => {
    stubGeolocation();
    // The request hangs until the query's AbortSignal fires.
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init?: RequestInit) =>
          new Promise<Response>((_resolve, reject) => {
            init?.signal?.addEventListener('abort', () =>
              reject(new DOMException('Aborted', 'AbortError'))
            );
          })
      )
    );
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const queryClient = createTestQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    renderHook(() => useCurrentPlace(), { wrapper });
    await waitFor(() => expect(fetch).toHaveBeenCalled());

    await queryClient.cancelQueries({ queryKey: ['current-place'] });

    expect(queryClient.getQueryData(['current-place'])).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
  });

  it('still resolves offline, as an unnamed place that is refetched on reconnect', async () => {
    stubGeolocation();
    onlineManager.setOnline(false);
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue(
        jsonResponse({
          city: 'Lviv',
          locality: 'Lviv',
          principalSubdivision: 'Lviv Oblast',
          countryName: 'Ukraine'
        })
      );
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const queryClient = createTestQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    );

    const { result } = renderHook(() => useCurrentPlace(), { wrapper });

    // No name yet: the UI shows "Your location" in the current language.
    await waitFor(() => expect(result.current.data?.nameUnresolved).toBe(true));
    expect(result.current.data?.place.name).toBe('');

    onlineManager.setOnline(true);
    await waitFor(() => expect(result.current.data?.place.name).toBe('Lviv'));
    expect(result.current.data?.nameUnresolved).toBeUndefined();
  });
});
