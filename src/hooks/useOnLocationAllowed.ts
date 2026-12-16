import { useEffect, useRef } from 'react';

/**
 * Calls `onAllowed` when the geolocation permission changes to "granted" (e.g. the user
 * re-enables it from the browser's site settings) while `active` is true.
 * Does nothing in browsers without the Permissions API.
 */
export function useOnLocationAllowed(active: boolean, onAllowed: () => void): void {
  const callbackRef = useRef(onAllowed);
  useEffect(() => {
    callbackRef.current = onAllowed;
  });

  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !navigator.permissions) return;

    let status: PermissionStatus | undefined;
    let cancelled = false;
    const handleChange = () => {
      if (status?.state === 'granted') callbackRef.current();
    };

    navigator.permissions
      .query({ name: 'geolocation' })
      .then(result => {
        if (cancelled) return;
        status = result;
        status.addEventListener('change', handleChange);
      })
      .catch((error: unknown) => {
        // Some browsers reject unknown permission names; the manual retry button still works.
        console.warn('Could not watch the geolocation permission', error);
      });

    return () => {
      cancelled = true;
      status?.removeEventListener('change', handleChange);
    };
  }, [active]);
}
