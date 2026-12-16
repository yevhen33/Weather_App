import { useEffect } from 'react';
import { useRouteAnnouncerStore } from '../store/routeAnnouncerStore';

export const APP_NAME = 'Weather App';

let isFirstTitle = true;

/** Test helper: the next title is treated as the initial page load again. */
export function resetPageTitleState(): void {
  isFirstTitle = true;
}

/**
 * Sets a unique document title per page (WCAG 2.4.2) and announces it to screen readers
 * after client-side navigation. The initial load isn't announced: the page is read anyway.
 */
export function usePageTitle(pageTitle: string): void {
  const announce = useRouteAnnouncerStore(state => state.announce);

  useEffect(() => {
    const title = `${pageTitle} · ${APP_NAME}`;
    if (document.title === title) return;
    document.title = title;

    if (isFirstTitle) {
      isFirstTitle = false;
      return;
    }
    announce(title);
  }, [pageTitle, announce]);
}
