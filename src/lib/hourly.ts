import type { HourlyForecast } from '../api/types';

export const UPCOMING_HOURS = 24;

/** "2026-12-16T20:15" → "2026-12-16T20": hourly entries are keyed by local date and hour. */
function hourKey(localDateTime: string): string {
  return localDateTime.slice(0, 13);
}

/**
 * The next `count` hours starting with the current one. Times are compared as local strings,
 * which is correct because the current time and the hourly series share the place's time zone.
 */
export function upcomingHours(
  hourly: HourlyForecast[],
  currentTime: string,
  count = UPCOMING_HOURS
): HourlyForecast[] {
  const currentKey = hourKey(currentTime);
  const start = hourly.findIndex(hour => hourKey(hour.time) >= currentKey);
  return start === -1 ? [] : hourly.slice(start, start + count);
}

/** All hours of one local date ("2026-12-16"). */
export function hoursForDate(hourly: HourlyForecast[], isoDate: string): HourlyForecast[] {
  return hourly.filter(hour => hour.time.startsWith(isoDate));
}
