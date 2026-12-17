import { getCurrentCoordinates, GeolocationUnavailableError, roundCoordinate } from './geolocation';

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

  it('rounds coordinates to ~1 km before anything else sees them', async () => {
    stubGeolocation(success =>
      success({
        coords: { latitude: 50.4501234, longitude: 30.5234567 }
      } as GeolocationPosition)
    );
    await expect(getCurrentCoordinates()).resolves.toEqual({ latitude: 50.45, longitude: 30.52 });
  });

  it('maps a permission error to a reason the UI can translate', async () => {
    stubGeolocation((_success, failure) =>
      failure?.({ code: 1, message: 'denied' } as GeolocationPositionError)
    );
    const error = await getCurrentCoordinates().catch((e: unknown) => e);
    expect(error).toBeInstanceOf(GeolocationUnavailableError);
    expect(error).toMatchObject({ reason: 'denied', message: 'Location access was denied.' });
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

describe('roundCoordinate', () => {
  it.each([
    [50.4549, 50.45],
    [50.455, 50.46],
    [-33.86882, -33.87],
    [-0.001, 0],
    [179.999, 180]
  ])('rounds %d to %d', (input, expected) => {
    expect(Object.is(roundCoordinate(input), expected)).toBe(true);
  });
});
