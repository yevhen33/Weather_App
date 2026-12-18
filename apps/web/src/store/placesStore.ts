import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Place } from '../api/types';

export const PLACES_STORAGE_KEY = 'skyhood:places';
export const MAX_RECENT_PLACES = 5;
export const MAX_FAVORITE_PLACES = 12;

/** A place that can be opened again by id (/search/:id). */
export type SavedPlace = Place & { id: number };

interface PlacesState {
  favorites: SavedPlace[];
  recents: SavedPlace[];
  /** The favorite removed last and where it was, so that it can be put back. */
  lastRemoved: { place: SavedPlace; index: number } | null;
  toggleFavorite: (place: SavedPlace) => void;
  removeFavorite: (id: number) => void;
  undoRemove: () => void;
  dismissRemoved: () => void;
  moveFavorite: (id: number, direction: -1 | 1) => void;
  addRecent: (place: SavedPlace) => void;
  clearRecents: () => void;
}

function toSavedPlace(place: SavedPlace): SavedPlace {
  const { id, name, country, region, timezone, latitude, longitude } = place;
  return { id, name, country, region, timezone, latitude, longitude };
}

function isSavedPlace(value: unknown): value is SavedPlace {
  if (typeof value !== 'object' || value === null) return false;
  const place = value as Record<string, unknown>;
  return (
    typeof place.id === 'number' &&
    typeof place.name === 'string' &&
    typeof place.latitude === 'number' &&
    typeof place.longitude === 'number'
  );
}

function sanitizeList(value: unknown, max: number): SavedPlace[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<number>();
  return value
    .filter(isSavedPlace)
    .filter(place => !seen.has(place.id) && Boolean(seen.add(place.id)))
    .slice(0, max)
    .map(toSavedPlace);
}

/** Drops malformed or duplicate entries from storage instead of crashing the UI. */
export function sanitizePlaces(stored: unknown): Pick<PlacesState, 'favorites' | 'recents'> {
  const value = typeof stored === 'object' && stored !== null ? stored : {};
  return {
    favorites: sanitizeList('favorites' in value ? value.favorites : [], MAX_FAVORITE_PLACES),
    recents: sanitizeList('recents' in value ? value.recents : [], MAX_RECENT_PLACES)
  };
}

export const usePlacesStore = create<PlacesState>()(
  persist(
    set => ({
      favorites: [],
      recents: [],
      lastRemoved: null,
      toggleFavorite: place =>
        set(state =>
          state.favorites.some(favorite => favorite.id === place.id)
            ? { favorites: state.favorites.filter(favorite => favorite.id !== place.id) }
            : { favorites: [...state.favorites, toSavedPlace(place)].slice(-MAX_FAVORITE_PLACES) }
        ),
      removeFavorite: id =>
        set(state => {
          const index = state.favorites.findIndex(favorite => favorite.id === id);
          const place = state.favorites[index];
          if (!place) return state;
          return {
            favorites: state.favorites.filter(favorite => favorite.id !== id),
            lastRemoved: { place, index }
          };
        }),
      undoRemove: () =>
        set(({ favorites, lastRemoved }) => {
          if (!lastRemoved) return {};
          const { place, index } = lastRemoved;
          // It may have been added again from the city page in the meantime.
          if (favorites.some(favorite => favorite.id === place.id)) return { lastRemoved: null };
          return {
            favorites: [...favorites.slice(0, index), place, ...favorites.slice(index)],
            lastRemoved: null
          };
        }),
      dismissRemoved: () => set({ lastRemoved: null }),
      moveFavorite: (id, direction) =>
        set(state => {
          const from = state.favorites.findIndex(favorite => favorite.id === id);
          const to = from + direction;
          if (from === -1 || to < 0 || to >= state.favorites.length) return state;
          const favorites = [...state.favorites];
          const [moved] = favorites.splice(from, 1);
          if (moved) favorites.splice(to, 0, moved);
          return { favorites };
        }),
      addRecent: place =>
        set(state => ({
          recents: [
            toSavedPlace(place),
            ...state.recents.filter(recent => recent.id !== place.id)
          ].slice(0, MAX_RECENT_PLACES)
        })),
      clearRecents: () => set({ recents: [] })
    }),
    {
      name: PLACES_STORAGE_KEY,
      partialize: ({ favorites, recents }) => ({ favorites, recents }),
      merge: (persisted, current) => ({ ...current, ...sanitizePlaces(persisted) })
    }
  )
);

export function useIsFavorite(id: number | undefined): boolean {
  return usePlacesStore(
    state => id !== undefined && state.favorites.some(place => place.id === id)
  );
}
