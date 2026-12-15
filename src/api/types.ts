/* Raw Open-Meteo / BigDataCloud response shapes (only the fields we request). */

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface GeocodingSearchResponse {
  results?: GeocodingResult[];
}

// Open-Meteo returns null where a model has no data (often the last days of a long range).
export interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number | null;
    apparent_temperature: number | null;
    relative_humidity_2m: number | null;
    weather_code: number | null;
    is_day: number | null;
    wind_speed_10m: number | null;
    wind_direction_10m: number | null;
    precipitation_probability: number | null;
  };
  daily: {
    time: string[];
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    apparent_temperature_max: (number | null)[];
    apparent_temperature_min: (number | null)[];
    relative_humidity_2m_max: (number | null)[];
    relative_humidity_2m_min: (number | null)[];
    precipitation_sum: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: (number | null)[];
    wind_gusts_10m_max: (number | null)[];
    uv_index_max: (number | null)[];
    sunrise: string[];
    sunset: string[];
  };
}

export interface ReverseGeocodeResponse {
  city?: string;
  locality?: string;
  principalSubdivision?: string;
  countryName?: string;
}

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

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  daily: DailyForecast[];
}
