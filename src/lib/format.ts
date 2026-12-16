const MISSING = '—';

const COMPASS_POINTS = [
  'N',
  'NNE',
  'NE',
  'ENE',
  'E',
  'ESE',
  'SE',
  'SSE',
  'S',
  'SSW',
  'SW',
  'WSW',
  'W',
  'WNW',
  'NW',
  'NNW'
] as const;

// Open-Meteo returns plain dates ("2026-12-15"). Parsing them as UTC and formatting in UTC
// keeps the weekday stable regardless of the viewer's own time zone.
function parseIsoDate(isoDate: string): Date {
  return new Date(`${isoDate}T00:00:00Z`);
}

function addDays(isoDate: string, days: number): string {
  const date = parseIsoDate(isoDate);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** "Today", "Tomorrow" or the weekday, relative to `today`: the place's current local date. */
export function formatDayLabel(isoDate: string, today: string, locale = 'en-US'): string {
  if (isoDate === today) return 'Today';
  if (isoDate === addDays(today, 1)) return 'Tomorrow';
  return parseIsoDate(isoDate).toLocaleDateString(locale, { weekday: 'short', timeZone: 'UTC' });
}

export function formatShortDate(isoDate: string, locale = 'en-US'): string {
  return parseIsoDate(isoDate).toLocaleDateString(locale, {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

// Times already come in the place's local time ("2026-12-15T07:51"), so no Date conversion.
export function formatTime(isoDateTime: string): string {
  return isoDateTime.slice(11, 16) || MISSING;
}

/**
 * Local date and time ("2026-12-17T08:05") at `date` in an IANA time zone, in the same format
 * as Open-Meteo's local times, or null if the zone is unknown.
 */
export function localDateTimeInTimeZone(date: Date, timeZone: string): string | null {
  let parts: Intl.DateTimeFormatPart[];
  try {
    parts = new Intl.DateTimeFormat('en-CA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone
    }).formatToParts(date);
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find(item => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}:${part('minute')}`;
}

/** Wall-clock time ("19:03") at `date` in an IANA time zone, or null if the zone is unknown. */
export function formatClockInTimeZone(date: Date, timeZone: string): string | null {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone
    }).format(date);
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }
}

/** "just now", "5 min ago", "2 h ago" for a past timestamp. */
export function formatTimeAgo(timestamp: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - timestamp) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} h ago`;
}

export function formatTemperature(value: number | null): string {
  if (value === null) return MISSING;
  // `+ 0` turns -0 into 0 so we never render "-0°".
  return `${Math.round(value) + 0}°`;
}

/** Spoken form of a temperature, e.g. "minus 3 degrees Celsius". */
export function describeTemperature(
  value: number | null,
  unitName: 'Celsius' | 'Fahrenheit' = 'Celsius'
): string {
  if (value === null) return 'not available';
  const rounded = Math.round(value) + 0;
  return `${rounded < 0 ? 'minus ' : ''}${Math.abs(rounded)} degrees ${unitName}`;
}

export function formatPercent(value: number | null): string {
  return value === null ? MISSING : `${Math.round(value)}%`;
}

export function formatNumber(value: number | null, fractionDigits = 1): string {
  if (value === null) return MISSING;
  return value.toFixed(fractionDigits).replace(/\.0+$/, '');
}

export function windDirectionLabel(degrees: number | null): string {
  if (degrees === null) return '';
  const normalized = ((degrees % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % COMPASS_POINTS.length;
  return COMPASS_POINTS[index] ?? 'N';
}

export function formatPlaceSubtitle(place: { region?: string; country?: string }): string {
  return [place.region, place.country].filter(Boolean).join(', ');
}
