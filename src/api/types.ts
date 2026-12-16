import type * as z from 'zod/mini';
import type {
  forecastResponseSchema,
  geocodingResultSchema,
  geocodingSearchResponseSchema,
  reverseGeocodeResponseSchema
} from './schemas';

/* Raw Open-Meteo / BigDataCloud response shapes, inferred from the runtime schemas. */

export type GeocodingResult = z.infer<typeof geocodingResultSchema>;
export type GeocodingSearchResponse = z.infer<typeof geocodingSearchResponseSchema>;
export type ForecastResponse = z.infer<typeof forecastResponseSchema>;
export type ReverseGeocodeResponse = z.infer<typeof reverseGeocodeResponseSchema>;

/* Domain models used by the UI. */

export interface Place {
  id?: number;
  name: string;
  country?: string;
  region?: string;
  timezone?: string;
  latitude: number;
  longitude: number;
}

export interface CurrentWeather {
  time: string;
  temperature: number | null;
  feelsLike: number | null;
  humidity: number | null;
  weatherCode: number | null;
  isDay: boolean;
  windSpeed: number | null;
  windDirection: number | null;
  precipitationProbability: number | null;
}

export interface DailyForecast {
  date: string;
  weatherCode: number | null;
  tempMax: number | null;
  tempMin: number | null;
  feelsLikeMax: number | null;
  feelsLikeMin: number | null;
  humidityMax: number | null;
  humidityMin: number | null;
  precipitationSum: number | null;
  precipitationProbability: number | null;
  windSpeedMax: number | null;
  windGustsMax: number | null;
  uvIndexMax: number | null;
  sunrise: string;
  sunset: string;
}

export interface HourlyForecast {
  /** Local time of the place, e.g. "2026-12-16T20:00". */
  time: string;
  temperature: number | null;
  feelsLike: number | null;
  precipitationProbability: number | null;
  precipitation: number | null;
  weatherCode: number | null;
  windSpeed: number | null;
  isDay: boolean;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  daily: DailyForecast[];
  /** Every hour of every forecast day, starting at local midnight of the first day. */
  hourly: HourlyForecast[];
}
