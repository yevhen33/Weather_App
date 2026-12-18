/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import svgr from 'vite-plugin-svgr';
import { VitePWA } from 'vite-plugin-pwa';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import { visualizer } from 'rollup-plugin-visualizer';
import vercelConfig from './vercel.json' with { type: 'json' };
import { devApiPlugin } from './scripts/dev-api.ts';
import {
  absoluteHeadTags,
  resolveSiteUrl,
  robotsTxt,
  sitemapXml,
  PRERENDERED_PATHS,
  staticPageFile,
  staticPages
} from './src/config/seo.ts';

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

/**
 * Emits robots.txt (+ sitemap.xml), the absolute Open Graph tags, and a prerendered HTML file per
 * static route so link-preview bots (which don't run JS) see that page's title and description.
 */
function seoPlugin(): Plugin {
  const siteUrl = resolveSiteUrl(process.env);
  return {
    name: 'skyhood-seo',
    // After Vite has emitted index.html, so the copies get the final asset links.
    enforce: 'post',
    transformIndexHtml: html =>
      html.replace('<!-- seo:absolute-tags -->', siteUrl ? absoluteHeadTags(siteUrl) : ''),
    generateBundle(_options, bundle) {
      if (!siteUrl) {
        this.warn('SITE_URL is not set: og:image, og:url and the sitemap are left out.');
      }
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robotsTxt(siteUrl) });

      const index = bundle['index.html'];
      if (index?.type !== 'asset' || typeof index.source !== 'string') {
        this.error('index.html is missing from the bundle');
      }
      for (const page of staticPages(index.source, siteUrl)) {
        this.emitFile({ type: 'asset', fileName: page.fileName, source: page.source });
      }
      if (siteUrl) {
        this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemapXml(siteUrl) });
      }
    }
  };
}

export default defineConfig({
  // .env files live in the repository root, shared by all apps.
  envDir: '../..',
  define: {
    // Busts the persisted React Query cache whenever a new build ships (data shapes may change).
    __BUILD_ID__: JSON.stringify(BUILD_ID)
  },
  plugins: [
    react(),
    tailwindcss(),
    svgr(),
    seoPlugin(),
    devApiPlugin(),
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
        name: 'Skyhood',
        short_name: 'Skyhood',
        description:
          'Current weather, hourly and 14-day forecasts, air quality and pollen for any city.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        theme_color: '#fdfcfb',
        background_color: '#fdfcfb',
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
        // The app shell is index.html; the per-route copies exist only for bots.
        globIgnores: ['og-image.png', ...PRERENDERED_PATHS.map(staticPageFile)],
        navigateFallback: '/index.html',
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            // Too many to precache: each is kept once it was shown.
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname.startsWith('/sky/'),
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'sky', cacheableResponse: { statuses: [200] } }
          },
          {
            // Before the rule below, which fails on every request it's asked about (#102).
            urlPattern: ({ url, sameOrigin }) => sameOrigin && url.pathname === '/api/news',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'news',
              networkTimeoutSeconds: 8,
              cacheableResponse: { statuses: [200] },
              expiration: { maxEntries: 1, maxAgeSeconds: DAY_SECONDS }
            }
          },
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
            { name: 'forms', test: /node_modules[\\/](react-hook-form|@hookform)[\\/]/ },
            // Our code that every page starts with. Otherwise each module shared with a lazy page
            // becomes a file of its own, and a dozen tiny files cost a network round trip.
            {
              name: 'app',
              tags: ['$initial'],
              test: /[\\/](apps[\\/]web|packages[\\/]ui)[\\/]src[\\/]/
            }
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
    include: ['src/**/*.test.{ts,tsx}', 'api/**/*.test.ts'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}', 'api/**/*.ts'],
      exclude: [
        'src/**/*.test.{ts,tsx}',
        'api/**/*.test.ts',
        'src/test/**',
        'src/main.tsx',
        'src/**/*.d.ts'
      ],
      reporter: ['text-summary', 'html'],
      // CI fails below these (npm run test:coverage). Current: ~94 / 88 / 93 / 95.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 }
    }
  }
});
