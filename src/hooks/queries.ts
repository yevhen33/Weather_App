import { useCallback } from 'react';
import { keepPreviousData, useQuery, useQueryClient, type Query } from '@tanstack/react-query';
import {
  getAirQuality,
  getForecast,
  getPlaceById,
  MIN_SEARCH_LENGTH,
  reverseGeocode,
  searchPlaces
} from '../api/openMeteo';
import type { Place } from '../api/types';
import { getCurrentCoordinates } from '../lib/geolocation';
import { useUnits } from '../store/unitsStore';

const FIVE_MINUTES = 5 * 60 * 1000;
/** Open-Meteo updates current conditions every 15 minutes. */
export const FORECAST_REFRESH_MS = 15 * 60 * 1000;

export const DEFAULT_PLACE: Place = {
  id: 703448,
  name: 'Kyiv',
  region: 'Kyiv City',
  country: 'Ukraine',
  timezone: 'Europe/Kyiv',
  latitude: 50.45466,
  longitude: 30.5238
};

export interface CurrentPlace {
  place: Place;
  /** Why we fell back to DEFAULT_PLACE; undefined when the user's location was used. */
  fallbackReason?: string;
  /** Reverse geocoding failed (e.g. offline): the place is only coordinates for now. */
  nameUnresolved?: boolean;
}

export const CURRENT_PLACE_QUERY_KEY = ['current-place'] as const;

export function useCurrentPlace() {
  return useQuery({
    queryKey: CURRENT_PLACE_QUERY_KEY,
    // A resolved place is kept for the session; an unnamed one is retried on reconnect.
    staleTime: (query: Query<CurrentPlace>) => (query.state.data?.nameUnresolved ? 0 : Infinity),
    retry: false,
    // Geolocation works offline and the lookup below has its own fallback, so never pause:
    // a paused query would leave Home on "Detecting your location…" with no network.
    networkMode: 'always',
    // React Query turns this off by default for networkMode 'always'.
    refetchOnReconnect: true,
    queryFn: async ({ signal }): Promise<CurrentPlace> => {
      let coords;
      try {
        coords = await getCurrentCoordinates();
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'Your location is unavailable.';
        return { place: DEFAULT_PLACE, fallbackReason: reason };
      }

      try {
        return { place: await reverseGeocode(coords.latitude, coords.longitude, signal) };
      } catch (error) {
        // A cancelled query must not be cached as a successful "Your location" result.
        if (signal.aborted) throw error;
        // The forecast only needs coordinates, so a failed name lookup is not fatal.
        console.warn('Reverse geocoding failed', error);
        return { place: { name: 'Your location', ...coords }, nameUnresolved: true };
      }
    }
  });
}

/**
 * Asks the browser for the location again. The current place is cached for the whole session
 * (a fallback to the default city included), so a retry has to reset that cache.
 */
export function useRedetectLocation(): () => Promise<void> {
  const queryClient = useQueryClient();
  return useCallback(
    () => queryClient.resetQueries({ queryKey: CURRENT_PLACE_QUERY_KEY }),
    [queryClient]
  );
}

export function useForecast(place: Place | undefined, days: number) {
  const units = useUnits();
  return useQuery({
    queryKey: [
      'forecast',
      place?.latitude,
      place?.longitude,
      days,
      units.temperature,
      units.windSpeed,
      units.precipitation
    ],
    enabled: place !== undefined,
    staleTime: FIVE_MINUTES,
    // Weather goes stale on a tab left open: refresh on return (if older than staleTime)
    // and periodically while the tab is visible.
    refetchOnWindowFocus: true,
    refetchInterval: FORECAST_REFRESH_MS,
    queryFn: ({ signal }) => {
      if (!place) throw new Error('Place is required');
      return getForecast(place.latitude, place.longitude, days, units, signal);
    }
  });
}

export function useAirQuality(place: Place) {
  return useQuery({
    queryKey: ['air-quality', place.latitude, place.longitude],
    staleTime: FIVE_MINUTES,
    refetchOnWindowFocus: true,
    // Air-quality models update hourly.
    refetchInterval: FORECAST_REFRESH_MS * 4,
    queryFn: ({ signal }) => getAirQuality(place.latitude, place.longitude, signal)
  });
}

export function usePlace(id: number | undefined) {
  return useQuery({
    queryKey: ['place', id],
    enabled: id !== undefined,
    staleTime: Infinity,
    queryFn: ({ signal }) => {
      if (id === undefined) throw new Error('Place id is required');
      return getPlaceById(id, signal);
    }
  });
}

export function usePlaceSearch(query: string) {
  const trimmed = query.trim();
  return useQuery({
    queryKey: ['place-search', trimmed.toLowerCase()],
    enabled: trimmed.length >= MIN_SEARCH_LENGTH,
    staleTime: FIVE_MINUTES,
    placeholderData: keepPreviousData,
    queryFn: ({ signal }) => searchPlaces(trimmed, signal)
  });
}
