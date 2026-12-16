// Production error reporting. Off unless VITE_SENTRY_DSN is set at build time.

import type * as SentryModuleNamespace from './sentry';

type SentryModule = typeof SentryModuleNamespace;

const dsn = import.meta.env.VITE_SENTRY_DSN;

let sentry: Promise<SentryModule | null> | undefined;

export function isMonitoringEnabled(): boolean {
  return Boolean(dsn);
}

/** Starts Sentry in the background; errors reported before it's ready are sent once it is. */
export function initMonitoring(): void {
  if (!dsn || sentry) return;
  sentry = import('./sentry')
    .then(module => {
      module.start(dsn);
      return module;
    })
    .catch((error: unknown) => {
      // Ad blockers often block the SDK chunk or its endpoint; the app must keep working.
      console.warn('Error reporting is unavailable', error);
      return null;
    });
}

/** Logs an error and, when monitoring is on, sends it (scrubbed) to Sentry. */
export function reportError(
  message: string,
  error: unknown,
  context?: Record<string, unknown>
): void {
  console.error(message, error);
  void sentry?.then(module => module?.capture(error, { message, ...context }));
}
