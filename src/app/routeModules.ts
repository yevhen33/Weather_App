/**
 * Lazy route modules. Calling a loader again returns the same promise (ES module cache),
 * so prefetching early just makes the later lazy() render instant.
 */
export const routeModules = {
  search: () => import('../pages/SearchPage/SearchPage'),
  city: () => import('../pages/CityPage/CityPage'),
  about: () => import('../pages/AboutPage/AboutPage'),
  contacts: () => import('../pages/ContactsPage/ContactsPage'),
  privacy: () => import('../pages/PrivacyPage/PrivacyPage'),
  notFound: () => import('../pages/NotFoundPage/NotFoundPage')
} as const;

const PATH_MODULES: Record<string, keyof typeof routeModules> = {
  '/search': 'search',
  '/about': 'about',
  '/contacts': 'contacts',
  '/privacy': 'privacy'
};

function prefetch(name: keyof typeof routeModules): void {
  routeModules[name]().catch((error: unknown) => {
    // A failed prefetch is harmless: navigating retries the import and the error boundary reports it.
    console.warn(`Prefetching the ${name} route failed`, error);
  });
}

/** Warm the chunk for a nav link on hover/focus, before the click. */
export function prefetchRoute(path: string): void {
  const name = PATH_MODULES[path];
  if (name) prefetch(name);
}

/** Search → City is the main flow: fetch both once the browser is idle after the first render. */
export function prefetchLikelyRoutes(): void {
  const run = () => {
    prefetch('search');
    prefetch('city');
  };
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 5000 });
  else setTimeout(run, 2000);
}
