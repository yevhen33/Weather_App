import { useCallback, useSyncExternalStore } from 'react';

/** Same as Tailwind's `md`. */
export const DESKTOP_QUERY = '(min-width: 48rem)';

/** For behavior that differs by screen size; what only looks different belongs in CSS. */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener('change', onChange);
      return () => media.removeEventListener('change', onChange);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
