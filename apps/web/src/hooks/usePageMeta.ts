import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { useRouteAnnouncerStore } from '../store/routeAnnouncerStore';

import { fullTitle } from '../config/pageHead';

export { APP_NAME } from '../config/pageHead';

let isFirstTitle = true;

/** Test helper: the next title is treated as the initial page load again. */
export function resetPageTitleState(): void {
  isFirstTitle = true;
}

/** Updates (or creates) a head element, so client-side navigation keeps one tag of each kind. */
function upsertHeadElement<K extends 'meta' | 'link'>(
  tag: K,
  selector: string,
  init: (element: HTMLElementTagNameMap[K]) => void,
  update: (element: HTMLElementTagNameMap[K]) => void
): void {
  let element = document.head.querySelector<HTMLElementTagNameMap[K]>(selector);
  if (!element) {
    element = document.createElement(tag);
    init(element);
    document.head.append(element);
  }
  update(element);
}

/**
 * Per-page head metadata:
 * - a unique document title (WCAG 2.4.2), announced to screen readers after client-side
 *   navigation (not on the initial load: the page is read anyway);
 * - the meta description and canonical URL, for search engines that render JS.
 *   Bots that don't run JS get the same tags from prerendered HTML (STATIC_PAGES, api/city-preview).
 */
export function usePageMeta(pageTitle: string, description: string): void {
  const announce = useRouteAnnouncerStore(state => state.announce);
  const { pathname } = useLocation();

  useEffect(() => {
    const title = fullTitle(pageTitle);
    if (document.title === title) return;
    document.title = title;

    if (isFirstTitle) {
      isFirstTitle = false;
      return;
    }
    announce(title);
  }, [pageTitle, announce]);

  useEffect(() => {
    upsertHeadElement(
      'meta',
      'meta[name="description"]',
      meta => (meta.name = 'description'),
      meta => (meta.content = description)
    );
  }, [description]);

  useEffect(() => {
    // Query strings and trailing slashes would otherwise count as separate pages.
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    upsertHeadElement(
      'link',
      'link[rel="canonical"]',
      link => (link.rel = 'canonical'),
      link => (link.href = `${window.location.origin}${path}`)
    );
  }, [pathname]);
}
