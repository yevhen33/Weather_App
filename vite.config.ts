/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import svgr from 'vite-plugin-svgr';
import vercelConfig from './vercel.json' with { type: 'json' };

// `vite preview` serves the production headers from vercel.json so the CSP can be checked locally.
const productionHeaders = Object.fromEntries(
  vercelConfig.headers
    .filter(rule => rule.source === '/(.*)')
    .flatMap(rule => rule.headers)
    .map(header => [header.key, header.value])
);

export default defineConfig({
  plugins: [react(), svgr()],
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
