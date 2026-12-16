import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { onlineManager } from '@tanstack/react-query';
import { resetPageTitleState } from '../hooks/usePageTitle';
import { useRouteAnnouncerStore } from '../store/routeAnnouncerStore';
import { useUnitsStore } from '../store/unitsStore';
import { usePlacesStore } from '../store/placesStore';
import { METRIC_UNITS } from '../api/openMeteo';

// jsdom reports en-US, which would default to imperial units; tests assume metric unless they opt in.
beforeEach(() => {
  useUnitsStore.setState(METRIC_UNITS);
  usePlacesStore.setState({ favorites: [], recents: [] });
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  resetPageTitleState();
  useRouteAnnouncerStore.setState({ message: '' });
  document.title = '';
  onlineManager.setOnline(true);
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
