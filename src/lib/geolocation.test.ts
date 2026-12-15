import { getCurrentCoordinates, GeolocationUnavailableError } from './geolocation';

function stubGeolocation(impl: Geolocation['getCurrentPosition']) {
  vi.stubGlobal('navigator', { ...navigator, geolocation: { getCurrentPosition: impl } });
}

afterEach(() => vi.unstubAllGlobals());

describe('getCurrentCoordinates', () => {
  it('resolves with coordinates', async () => {
    stubGeolocation(success =>
      success({ coords: { latitude: 1, longitude: 2 } } as GeolocationPosition)
    );
    await expect(getCurrentCoordinates()).resolves.toEqual({ latitude: 1, longitude: 2 });
  });

  it('maps a permission error to a readable message', async () => {
    stubGeolocation((_success, failure) =>
      failure?.({ code: 1, message: 'denied' } as GeolocationPositionError)
    );
    await expect(getCurrentCoordinates()).rejects.toEqual(
      new GeolocationUnavailableError('Location access was denied.')
    );
  });

  it('rejects when geolocation is not supported', async () => {
    vi.stubGlobal('navigator', {});
    await expect(getCurrentCoordinates()).rejects.toThrow('not supported');
  });

  it('gives up if the permission prompt is never answered', async () => {
    vi.useFakeTimers();
    try {
      stubGeolocation(() => {
        // Simulates an ignored permission prompt: neither callback ever fires.
      });
      const result = getCurrentCoordinates(1_000);
      const assertion = expect(result).rejects.toThrow('took too long');
      await vi.advanceTimersByTimeAsync(10_000);
      await assertion;
    } finally {
      vi.useRealTimers();
    }
  });
});
