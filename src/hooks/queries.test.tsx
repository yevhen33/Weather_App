import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClientProvider } from '@tanstack/react-query';
import { useCurrentPlace } from './queries';
import { createTestQueryClient } from '../test/utils';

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
});
