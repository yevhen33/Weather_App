import { defineConfig, minimal2023Preset } from '@vite-pwa/assets-generator/config';

// Generates favicon.ico, PWA icons (incl. maskable) and the apple-touch-icon from public/icon.svg.
// Run `npm run generate-pwa-assets` after changing the SVG.
export default defineConfig({
  headLinkOptions: { preset: '2023' },
  preset: {
    ...minimal2023Preset,
    maskable: { ...minimal2023Preset.maskable, resizeOptions: { background: '#00b33f' } },
    apple: { ...minimal2023Preset.apple, resizeOptions: { background: '#00b33f' } }
  },
  images: ['public/icon.svg']
});
