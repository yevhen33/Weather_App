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

export function formatDayLabel(isoDate: string, index: number, locale = 'en-US'): string {
  if (index === 0) return 'Today';
  if (index === 1) return 'Tomorrow';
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

export function formatTemperature(value: number | null): string {
  if (value === null) return MISSING;
  // `+ 0` turns -0 into 0 so we never render "-0°".
  return `${Math.round(value) + 0}°`;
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
