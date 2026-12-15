import type { ForecastResponse, GeocodingResult, Place } from '../api/types';

export const kyivResult: GeocodingResult = {
  id: 703448,
  name: 'Kyiv',
  latitude: 50.45466,
  longitude: 30.5238,
  country: 'Ukraine',
  country_code: 'UA',
  admin1: 'Kyiv City',
  timezone: 'Europe/Kyiv'
};

export const lvivResult: GeocodingResult = {
  id: 702550,
  name: 'Lviv',
  latitude: 49.83826,
  longitude: 24.02324,
  country: 'Ukraine',
  admin1: 'Lviv Oblast',
  timezone: 'Europe/Kyiv'
};

export const kyivPlace: Place = {
  id: 703448,
  name: 'Kyiv',
  country: 'Ukraine',
  region: 'Kyiv City',
  timezone: 'Europe/Kyiv',
  latitude: 50.45466,
  longitude: 30.5238
};

export function makeForecastResponse(days = 3): ForecastResponse {
  const dates = Array.from(
    { length: days },
    (_, i) => `2026-12-${String(15 + i).padStart(2, '0')}`
  );
  const fill = <T>(value: T) => dates.map(() => value);
  return {
    timezone: 'Europe/Kyiv',
    current: {
      time: '2026-12-15T21:00',
      temperature_2m: -2.4,
      apparent_temperature: -5.5,
      relative_humidity_2m: 94,
      weather_code: 3,
      is_day: 0,
      wind_speed_10m: 1.8,
      wind_direction_10m: 289,
      precipitation_probability: 3
    },
    daily: {
      time: dates,
      weather_code: fill(71),
      temperature_2m_max: fill(0.4),
      temperature_2m_min: fill(-4.2),
      apparent_temperature_max: fill(-3),
      apparent_temperature_min: fill(-8),
      relative_humidity_2m_max: fill(98),
      relative_humidity_2m_min: fill(80),
      precipitation_sum: fill(1.2),
      precipitation_probability_max: fill(45),
      wind_speed_10m_max: fill(2.47),
      wind_gusts_10m_max: fill(6.1),
      uv_index_max: fill(0.5),
      sunrise: dates.map(d => `${d}T07:51`),
      sunset: dates.map(d => `${d}T15:54`)
    }
  };
}
