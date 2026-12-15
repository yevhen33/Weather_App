export interface Coordinates {
  latitude: number;
  longitude: number;
}

export class GeolocationUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'GeolocationUnavailableError';
  }
}

const GEOLOCATION_MESSAGES: Record<number, string> = {
  1: 'Location access was denied.',
  2: 'Your location could not be determined.',
  3: 'Getting your location took too long.'
};

/** Extra time for the user to answer the browser permission prompt. */
const PROMPT_GRACE_MS = 5_000;

export function getCurrentCoordinates(timeoutMs = 10_000): Promise<Coordinates> {
  if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
    return Promise.reject(
      new GeolocationUnavailableError('Geolocation is not supported by this browser.')
    );
  }

  return new Promise((resolve, reject) => {
    // The native `timeout` only starts once permission is granted, so an ignored permission
    // prompt would never settle. This guard covers the whole call.
    const guard = setTimeout(
      () => reject(new GeolocationUnavailableError(GEOLOCATION_MESSAGES[3] ?? 'Timed out.')),
      timeoutMs + PROMPT_GRACE_MS
    );

    navigator.geolocation.getCurrentPosition(
      position => {
        clearTimeout(guard);
        resolve({ latitude: position.coords.latitude, longitude: position.coords.longitude });
      },
      error => {
        clearTimeout(guard);
        reject(
          new GeolocationUnavailableError(
            GEOLOCATION_MESSAGES[error.code] ?? 'Your location is unavailable.'
          )
        );
      },
      { timeout: timeoutMs, maximumAge: 10 * 60 * 1000 }
    );
  });
}
