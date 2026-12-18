import type { AirQuality, CurrentWeather, Forecast, HourlyForecast } from '../api/types';
import { en, type Messages } from '../i18n/messages/en';
import type { Units } from '../store/unitsStore';
import { addDays, formatTime } from './format';
import { aqiSeverity, type AqiScale } from './indices';
import { isWetHour, precipitationKind } from './precipitation';
import { toCelsius, toMetresPerSecond } from './units';

/** Nobody is told to go for a walk at night: the window starts and ends within these hours. */
const FIRST_HOUR = 7;
const LAST_HOUR = 22;
const MAX_LENGTH = 3;
/** With less left of the evening, tomorrow is more useful. */
const MIN_HOURS_LEFT = 2;

/** Feels-like °C outside which no hour is recommended. */
const TOO_COLD = -15;
const TOO_HOT = 32;
/** Comfortable for a walk or a run, °C. */
const IDEAL_MIN = 14;
const IDEAL_MAX = 21;
/** m/s */
const TOO_WINDY = 10;
const BREEZE = 4;
const TOO_MUCH_UV = 8;
const HIGH_UV = 6;

// Penalties, in degrees away from a comfortable temperature.
const DARK = 5;
const STRONG_SUN = 4;
const MODERATE_AIR = 3;
const PER_RAIN_PERCENT = 0.1;

export type BestTime =
  | { type: 'window'; day: 'today' | 'tomorrow'; from: string; to: string; isNow: boolean }
  | { type: 'none'; day: 'today' | 'tomorrow' };

interface OutsideInput {
  current: Pick<CurrentWeather, 'weatherCode'>;
  hourly: Forecast['hourly'];
  /** Undefined while or if the air quality is unknown: then it isn't taken into account. */
  air: AirQuality | undefined;
  scale: AqiScale;
  units: Units;
  /** Local date and time of the place. */
  localNow: string;
}

const hourOf = (time: string): number => Number(time.slice(11, 13));

/** How unpleasant an hour is; null when it can't be recommended. */
function penalty(
  hour: HourlyForecast,
  aqi: number | null,
  { scale, units }: Pick<OutsideInput, 'scale' | 'units'>
): number | null {
  const degrees = hour.feelsLike ?? hour.temperature;
  // Without these it would be a guess.
  if (degrees === null || hour.precipitationProbability === null) return null;
  if (isWetHour(hour)) return null;

  const feelsLike = toCelsius(degrees, units.temperature);
  if (feelsLike < TOO_COLD || feelsLike > TOO_HOT) return null;
  const wind = toMetresPerSecond(hour.windSpeed ?? 0, units.windSpeed);
  if (wind >= TOO_WINDY) return null;
  const uv = hour.uvIndex ?? 0;
  if (uv >= TOO_MUCH_UV) return null;
  const air = aqi === null ? 'good' : aqiSeverity(aqi, scale);
  if (air === 'poor') return null;

  return (
    Math.max(IDEAL_MIN - feelsLike, feelsLike - IDEAL_MAX, 0) +
    Math.max(wind - BREEZE, 0) +
    hour.precipitationProbability * PER_RAIN_PERCENT +
    (hour.isDay ? 0 : DARK) +
    (uv >= HIGH_UV ? STRONG_SUN : 0) +
    (air === 'moderate' ? MODERATE_AIR : 0)
  );
}

/** The best run of hours, as long as possible up to MAX_LENGTH; the earliest of equal ones. */
function bestWindow(penalties: (number | null)[]): { start: number; length: number } | null {
  for (let length = MAX_LENGTH; length > 0; length--) {
    let best: { start: number; total: number } | null = null;
    for (let start = 0; start + length <= penalties.length; start++) {
      const values = penalties.slice(start, start + length);
      if (values.includes(null)) continue;
      const total = values.reduce<number>((sum, value) => sum + (value ?? 0), 0);
      if (best === null || total < best.total) best = { start, total };
    }
    if (best) return { start: best.start, length };
  }
  return null;
}

/**
 * The best time today for a walk or a run, or tomorrow when the day is almost over.
 * Null when the forecast lacks the data to tell.
 */
export function bestTimeOutside(input: OutsideInput): BestTime | null {
  const { current, hourly, air, scale, localNow } = input;
  const today = localNow.slice(0, 10);
  const usable = (date: string, firstHour: number) =>
    hourly.filter(({ time }) => {
      const hour = hourOf(time);
      return time.startsWith(date) && hour >= Math.max(firstHour, FIRST_HOUR) && hour < LAST_HOUR;
    });

  const currentHour = hourOf(localNow);
  let day: 'today' | 'tomorrow' = 'today';
  let hours = usable(today, currentHour);
  if (hours.length < MIN_HOURS_LEFT) {
    day = 'tomorrow';
    hours = usable(addDays(today, 1), FIRST_HOUR);
  }
  const isKnown = hours.some(
    hour => hour.precipitationProbability !== null && (hour.feelsLike ?? hour.temperature) !== null
  );
  if (!isKnown) return null;

  const aqiByTime = new Map(
    air?.hourly.map(hour => [hour.time, scale === 'us' ? hour.usAqi : hour.europeanAqi])
  );
  const isCurrent = (hour: HourlyForecast) => day === 'today' && hourOf(hour.time) === currentHour;
  const window = bestWindow(
    hours.map(hour =>
      // It's raining right now, whatever the chance for this hour was.
      isCurrent(hour) && precipitationKind(current.weatherCode)
        ? null
        : penalty(hour, aqiByTime.get(hour.time) ?? null, { scale, units: input.units })
    )
  );
  const first = window && hours[window.start];
  if (!first) return { type: 'none', day };
  const end = String(hourOf(first.time) + window.length).padStart(2, '0');
  return {
    type: 'window',
    day,
    from: first.time,
    to: `${first.time.slice(0, 11)}${end}:00`,
    isNow: isCurrent(first)
  };
}

/** "Best time to go out: 13:00–16:00" */
export function describeBestTime(best: BestTime, t: Messages = en): string {
  const text = t.outside;
  if (best.type === 'none') return text.none[best.day];
  const to = formatTime(best.to);
  if (best.isNow) return text.now(to);
  return text[best.day](`${formatTime(best.from)}–${to}`);
}
