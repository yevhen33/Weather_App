import { useRegisterSW } from 'virtual:pwa-register/react';
import { reportError } from '../lib/monitoring';

const UPDATE_CHECK_MS = 60 * 60 * 1000;

export interface ServiceWorkerUpdate {
  updateAvailable: boolean;
  applyUpdate: () => void;
  dismiss: () => void;
}

/** Registers the service worker and reports when a new version is waiting. */
export function useServiceWorkerUpdate(): ServiceWorkerUpdate {
  const {
    needRefresh: [updateAvailable, setUpdateAvailable],
    updateServiceWorker
  } = useRegisterSW({
    onRegisteredSW(_url, registration) {
      if (!registration) return;
      // Long-lived tabs would otherwise only see a new deploy after a navigation.
      setInterval(() => {
        if (navigator.onLine) void registration.update();
      }, UPDATE_CHECK_MS);
    },
    onRegisterError(error: unknown) {
      reportError('Service worker registration failed', error);
    }
  });

  return {
    updateAvailable,
    applyUpdate: () => void updateServiceWorker(true),
    dismiss: () => setUpdateAvailable(false)
  };
}
