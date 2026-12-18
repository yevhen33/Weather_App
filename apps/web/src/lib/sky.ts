import type { WeatherIconKind } from './weatherCode';

export type SkyWeather = 'clear' | 'partly' | 'clouds' | 'fog' | 'rain' | 'snow' | 'storm';
export type SkyTime = 'morning' | 'day' | 'evening' | 'night';

const SKY_WEATHER: Record<WeatherIconKind, SkyWeather> = {
  clear: 'clear',
  'partly-cloudy': 'partly',
  cloudy: 'clouds',
  fog: 'fog',
  drizzle: 'rain',
  rain: 'rain',
  snow: 'snow',
  thunderstorm: 'storm'
};

// Minutes around sunrise and sunset when the light is warm.
const DAWN_BEFORE = 40;
const MORNING_AFTER = 90;
const EVENING_BEFORE = 75;
const DUSK_AFTER = 40;

/** Minutes since midnight of a local time ("2026-12-15T07:51"), or null without a time. */
export function minutesOfDay(localDateTime: string): number | null {
  const match = /T(\d{2}):(\d{2})/.exec(localDateTime);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** The part of the day at the place. All times are local to it. */
export function skyTime(now: string, sunrise: string, sunset: string, isDay: boolean): SkyTime {
  const time = minutesOfDay(now);
  const rise = minutesOfDay(sunrise);
  const set = minutesOfDay(sunset);
  // Polar day and night have no usable sunrise and sunset.
  if (time === null || rise === null || set === null || rise >= set) return isDay ? 'day' : 'night';
  if (time < rise - DAWN_BEFORE || time > set + DUSK_AFTER) return 'night';
  if (time < rise + MORNING_AFTER && time < (rise + set) / 2) return 'morning';
  return time > set - EVENING_BEFORE ? 'evening' : 'day';
}

/** `wide` is the card on desktop, `tall` the background on phones. Files: public/sky. */
export function skyUrl(kind: WeatherIconKind, time: SkyTime, crop: 'wide' | 'tall'): string {
  return `/sky/${SKY_WEATHER[kind]}-${time}-${crop}.webp`;
}

/** How far the sun is between sunrise (0) and sunset (1), or null for polar day and night. */
export function sunProgress(now: string, sunrise: string, sunset: string): number | null {
  const time = minutesOfDay(now);
  const rise = minutesOfDay(sunrise);
  const set = minutesOfDay(sunset);
  if (time === null || rise === null || set === null || rise >= set) return null;
  return Math.min(Math.max((time - rise) / (set - rise), 0), 1);
}
