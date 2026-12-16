const sentry = vi.hoisted(() => ({ start: vi.fn(), capture: vi.fn() }));
vi.mock('./sentry', () => sentry);

async function loadMonitoring(dsn: string | undefined) {
  vi.resetModules();
  vi.stubEnv('VITE_SENTRY_DSN', dsn ?? '');
  return import('./index');
}

describe('monitoring', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('is off without a DSN: errors are only logged and Sentry is never started', async () => {
    const monitoring = await loadMonitoring(undefined);
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});

    monitoring.initMonitoring();
    monitoring.reportError('Failed to save', new Error('quota'));
    await Promise.resolve();

    expect(monitoring.isMonitoringEnabled()).toBe(false);
    expect(log).toHaveBeenCalledWith('Failed to save', expect.any(Error));
    expect(sentry.start).not.toHaveBeenCalled();
    expect(sentry.capture).not.toHaveBeenCalled();
  });

  it('starts Sentry with the DSN and sends reported errors with their context', async () => {
    const monitoring = await loadMonitoring('https://key@o1.ingest.de.sentry.io/1');
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const error = new Error('boom');

    monitoring.initMonitoring();
    monitoring.reportError('Unhandled error in page', error, { componentStack: 'at Page' });

    await vi.waitFor(() =>
      expect(sentry.capture).toHaveBeenCalledWith(error, {
        message: 'Unhandled error in page',
        componentStack: 'at Page'
      })
    );
    expect(sentry.start).toHaveBeenCalledWith('https://key@o1.ingest.de.sentry.io/1');
    expect(monitoring.isMonitoringEnabled()).toBe(true);
  });
});
