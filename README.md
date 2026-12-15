# Weather App

Current weather and a 14-day forecast for your location, plus a detailed 7-day forecast for any
city in the world. No API key needed.

## Quick start

Requires Node.js ≥ 22.22.

```bash
npm install
npm run dev        # http://localhost:8008
```

## Scripts

| Command                 | What it does                                 |
| ----------------------- | -------------------------------------------- |
| `npm run dev`           | Dev server with HMR                          |
| `npm run build`         | Type-check and build to `dist/`              |
| `npm run preview`       | Serve the production build                   |
| `npm test`              | Run unit and component tests (Vitest)        |
| `npm run test:coverage` | Tests with coverage report                   |
| `npm run lint`          | ESLint (TypeScript, React Hooks, a11y)       |
| `npm run check`         | Typecheck + lint + format check + tests (CI) |

## Git hooks (husky)

Installed automatically by `npm install`.

- **pre-commit**: lint-staged (ESLint `--fix` + Prettier on staged files), typecheck, tests
- **pre-push**: full `npm run check` + production build

## Features

1. **Home**: weather where you are (browser geolocation). If you deny location access, it falls back to Kyiv and tells you why.
2. **Search**: city autocomplete from the 2nd character, with keyboard navigation (↑/↓/Enter/Esc).
3. **City page** (`/search/:id`): a detailed 7-day forecast.
4. **About** and **Contacts**: forms with validation. Submissions are saved to `localStorage` (no backend).
5. **Light / dark / system theme**: remembered in `localStorage` and applied before first paint, with no flash.

## Tech stack

- React 19, TypeScript 6, Vite 8
- React Router 8, TanStack Query 5 (server state), Zustand 5 (theme)
- React Hook Form + Zod (forms)
- Sass with design tokens (CSS custom properties) and a mobile-first layout
- Vitest + Testing Library

## Project structure

```
src/
  api/          Open-Meteo client, response → domain mapping
  app/          App shell, routes, QueryClient
  components/   UI components (one folder each: .tsx + .scss + tests)
  hooks/        Data hooks (react-query), theme, debounce
  lib/          Pure helpers: formatting, WMO weather codes, geolocation, storage
  pages/        Route components (lazy-loaded except Home)
  store/        Zustand theme store
  styles/       design-system → base → layout → utilities
  test/         Test setup, fixtures, render helpers
```

## Data sources

- Weather and geocoding: [Open-Meteo](https://open-meteo.com/) (CC BY 4.0)
- City name from coordinates: [BigDataCloud](https://www.bigdatacloud.com/) client-side reverse geocoding
