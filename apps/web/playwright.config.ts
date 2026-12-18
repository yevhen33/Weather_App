import { defineConfig, devices } from '@playwright/test';

const PORT = 8008;
const isCI = Boolean(process.env.CI);

/**
 * E2E smoke tests against the production build (`vite preview`), with every external API
 * mocked in e2e/mocks.ts so runs are stable and offline-safe.
 */
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    // Requests made by a service worker bypass page.route(), which would defeat the mocks.
    serviceWorkers: 'block',
    // en-IE: English text, metric units (°C, km/h) and a fixed zone for stable assertions.
    locale: 'en-IE',
    timezoneId: 'Europe/Kyiv',
    trace: 'retain-on-failure'
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run preview',
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !isCI,
    timeout: 30_000
  }
});
