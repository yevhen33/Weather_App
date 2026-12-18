import type { CurrentWeather, HourlyForecast } from '../api/types';
import type { Units } from '../store/unitsStore';
import { isWetHour, precipitationKind } from './precipitation';
import { describeWeatherCode } from './weatherCode';

export type Clothing = 'freezing' | 'cold' | 'cool' | 'mild' | 'warm' | 'hot';
export type Hint =
  'storm' | 'ice' | 'wind' | 'umbrella' | 'snow' | 'uv' | 'sunnyCold' | 'sunny' | 'noUmbrella';

export interface Advice {
  clothing: Clothing;
  hint: Hint;
}

/** Feels-like temperature in °C below which each piece of advice applies. */
const CLOTHING: [below: number, clothing: Clothing][] = [
  [-10, 'freezing'],
  [5, 'cold'],
  [13, 'cool'],
  [20, 'mild'],
  [28, 'warm']
];

/** Strong enough to break umbrellas and branches, m/s. */
const STRONG_GUSTS = 15;
const HIGH_UV = 6;
const FREEZING_CODES = [56, 57, 66, 67];
/** Late in the evening "today" is too short to plan for. */
const MIN_HOURS_AHEAD = 6;

const METRES_PER_SECOND: Record<Units['windSpeed'], number> = {
  ms: 1,
  kmh: 1 / 3.6,
  mph: 0.44704
};

function toCelsius(value: number, unit: Units['temperature']): number {
  return unit === 'fahrenheit' ? ((value - 32) * 5) / 9 : value;
}

function hintFor(
  current: CurrentWeather,
  hours: HourlyForecast[],
  clothing: Clothing,
  units: Units
): Hint {
  const wet = hours.filter(
    (hour, index) =>
      isWetHour(hour) || (index === 0 && precipitationKind(current.weatherCode) !== null)
  );
  const codes = [current.weatherCode, ...wet.map(hour => hour.weatherCode)];
  const kinds = new Set(codes.map(precipitationKind));
  const gusts = (current.windGusts ?? 0) * METRES_PER_SECOND[units.windSpeed];

  if (kinds.has('storm')) return 'storm';
  if (codes.some(code => code !== null && FREEZING_CODES.includes(code))) return 'ice';
  if (gusts >= STRONG_GUSTS) return 'wind';
  if (kinds.has('rain')) return 'umbrella';
  if (kinds.has('snow')) return 'snow';
  // A high chance without a code for what it will be.
  if (wet.length > 0) return 'umbrella';
  if ((current.uvIndex ?? 0) >= HIGH_UV) return 'uv';
  const isSunny = current.isDay && describeWeatherCode(current.weatherCode).icon === 'clear';
  if (isSunny && current.weatherCode !== null) {
    return clothing === 'freezing' || clothing === 'cold' ? 'sunnyCold' : 'sunny';
  }
  return 'noUmbrella';
}

/**
 * What to wear now and the one thing to know for the rest of the day. `hours` starts with the
 * current hour. Null when the temperature is unknown: no advice is better than a guess.
 */
export function getAdvice(
  current: CurrentWeather,
  hours: HourlyForecast[],
  units: Units
): Advice | null {
  const feelsLike = current.feelsLike ?? current.temperature;
  if (feelsLike === null) return null;
  const celsius = toCelsius(feelsLike, units.temperature);
  const clothing = CLOTHING.find(([below]) => celsius < below)?.[1] ?? 'hot';

  const today = hours[0]?.time.slice(0, 10) ?? '';
  const ahead = hours.filter(
    (hour, index) => index < MIN_HOURS_AHEAD || hour.time.startsWith(today)
  );
  return { clothing, hint: hintFor(current, ahead, clothing, units) };
}
