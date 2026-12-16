/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import { VitePWA } from 'vite-plugin-pwa';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { visualizer } from 'rollup-plugin-visualizer';
import vercelConfig from './vercel.json' with { type: 'json' };
import { absoluteHeadTags, resolveSiteUrl, robotsTxt, sitemapXml } from './src/config/seo.ts';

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

// Identifies this build: busts the persisted query cache and names the Sentry release.
const BUILD_ID = process.env.VERCEL_GIT_COMMIT_SHA ?? new Date().toISOString();

// Source maps are built only to be uploaded to Sentry, then deleted: they're never deployed.
const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN;

/** Emits robots.txt (+ sitemap.xml) and the absolute Open Graph tags for the build. */
function seoPlugin(): Plugin {
  const siteUrl = resolveSiteUrl(process.env);
  return {
    name: 'weather-app-seo',
    transformIndexHtml: html =>
      html.replace('<!-- seo:absolute-tags -->', siteUrl ? absoluteHeadTags(siteUrl) : ''),
    generateBundle() {
      if (!siteUrl) {
        this.warn('SITE_URL is not set: og:image, og:url and the sitemap are left out.');
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) });
      if (siteUrl) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
      }
    }
  };
}

export default defineConfig({
  define: {
    // Busts the persisted React Query cache whenever a new build ships (data shapes may change).
    __BUILD_ID__: JSON.stringify(BUILD_ID)
  },
  plugins: [
    react(),
    svgr(),
    seoPlugin(),
    // `npm run analyze` writes an interactive treemap of the bundle to dist/stats.html.
    process.env.ANALYZE
      ? visualizer({
          filename: process.env.ANALYZE === 'json' ? 'dist/stats.json' : 'dist/stats.html',
          template: process.env.ANALYZE === 'json' ? 'raw-data' : 'treemap',
          gzipSize: true
        })
      : null,
    sentryAuthToken
      ? sentryVitePlugin({
          org: process.env.SENTRY_ORG,
          project: process.env.SENTRY_PROJECT,
          authToken: sentryAuthToken,
          release: { name: BUILD_ID },
          sourcemaps: { filesToDeleteAfterUpload: ['dist/**/*.map'] },
          telemetry: false
        })
      : null,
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
        // Only link-preview bots need the social image.
        globIgnores: ['og-image.png'],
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
  build: {
    // dist/.vite/manifest.json lets scripts/check-bundle-size.mjs find the initial chunks.
    manifest: true,
    sourcemap: sentryAuthToken ? 'hidden' : false,
    rolldownOptions: {
      output: {
        // Named vendor chunks: readable build output, and app deploys don't bust their cache.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'router', test: /node_modules[\\/]react-router[\\/]/ },
            { name: 'query', test: /node_modules[\\/]@tanstack[\\/]/ },
            { name: 'forms', test: /node_modules[\\/](react-hook-form|@hookform)[\\/]/ }
          ]
        }
      }
    }
  },
  server: { port: 8008 },
  preview: { port: 8008, headers: productionHeaders },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    // e2e/*.spec.ts are Playwright tests (npm run e2e).
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/**/*.test.{ts,tsx}', 'src/test/**', 'src/main.tsx', 'src/**/*.d.ts'],
      reporter: ['text-summary', 'html'],
      // CI fails below these (npm run test:coverage). Current: ~94 / 88 / 93 / 95.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 }
    }
  }
});
