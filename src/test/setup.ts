import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { resetPageTitleState } from '../hooks/usePageTitle';
import { useRouteAnnouncerStore } from '../store/routeAnnouncerStore';

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetPageTitleState();
  useRouteAnnouncerStore.setState({ message: '' });
  document.title = '';
});

// jsdom doesn't implement matchMedia.
if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string): MediaQueryList => ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false
    })
  });
}
