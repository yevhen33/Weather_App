import { create } from 'zustand';

interface RouteAnnouncerState {
  /** Text for the polite live region; empty until the first client-side navigation. */
  message: string;
  announce: (message: string) => void;
}

export const useRouteAnnouncerStore = create<RouteAnnouncerState>()(set => ({
  message: '',
  announce: message => set({ message })
}));
