import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { onlineManager } from '@tanstack/react-query';
import { resetPageTitleState } from '../hooks/usePageMeta';
import { useRouteAnnouncerStore } from '../store/routeAnnouncerStore';
import { useUnitsStore } from '../store/unitsStore';
import { usePlacesStore } from '../store/placesStore';
import { METRIC_UNITS } from '../api/openMeteo';
import { FIXTURE_NOW } from './fixtures';

// jsdom reports en-US, which would default to imperial units; tests assume metric unless they opt in.
// Only Date is faked: timers stay real, so waitFor, debounce and React Query behave as usual.
// Tests can still install their own clock.
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'], now: FIXTURE_NOW });
  useUnitsStore.setState(METRIC_UNITS);
  usePlacesStore.setState({ favorites: [], recents: [] });
});

afterEach(() => {
  vi.useRealTimers();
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
