/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { VitePWA } from 'vite-plugin-pwa';
import vercelConfig from './vercel.json' with { type: 'json' };

// `vite preview` serves the production headers from vercel.json so the CSP can be checked locally.
const productionHeaders = Object.fromEntries(
  vercelConfig.headers
    .filter(rule => rule.source === '/(.*)')
    .flatMap(rule => rule.headers)
    .map(header => [header.key, header.value])
);

const API_ORIGINS = new Set([
  'https://api.open-meteo.com',
  'https://geocoding-api.open-meteo.com',
  'https://air-quality-api.open-meteo.com'
]);

const DAY_SECONDS = 24 * 60 * 60;

export default defineConfig({
  define: {
    // Busts the persisted React Query cache whenever a new build ships (data shapes may change).
    __BUILD_ID__: JSON.stringify(new Date().toISOString())
  },
  plugins: [
    react(),
    svgr(),
    VitePWA({
      registerType: 'prompt',
      // Registered from src/pwa/UpdatePrompt.tsx, so no inline script is needed (CSP).
      injectRegister: false,
      manifest: {
        id: '/',
        name: 'Weather App',
        short_name: 'Weather',
        description:
          'Current weather, hourly and 14-day forecasts, air quality and pollen for any city.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#ffffff',
        background_color: '#ffffff',
        categories: ['weather', 'utilities'],
        icons: [
          { src: 'pwa-64x64.png', sizes: '64x64', type: 'image/png' },
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable'
          }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,svg,png,ico,txt}'],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // NetworkFirst, not StaleWhileRevalidate: a "Refresh" must never be answered
            // from cache while online. The cache is only the offline fallback.
            urlPattern: ({ url, request }) =>
              request.method === 'GET' && API_ORIGINS.has(url.origin),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'weather-api',
              networkTimeoutSeconds: 8,
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 60, maxAgeSeconds: DAY_SECONDS }
            }
          }
        ]
      }
    })
  ],
  server: { port: 8008 },
  preview: { port: 8008, headers: productionHeaders },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/**/*.d.ts']
    }
  }
});
